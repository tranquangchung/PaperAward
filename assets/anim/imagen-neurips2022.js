/* imagen-neurips2022 — animated explainer: Imagen — Photorealistic Text-to-Image
 * Diffusion Models with Deep Language Understanding (Saharia et al., NeurIPS 2022).
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/collins-pcfg-acl1997.js.
 * Usage: <script src="assets/anim/imagen-neurips2022.js"></script>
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
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function sub(t, a, b) { return ease(clamp((t - a) / (b - a), 0, 1)); }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* card helper: rounded rect + title + wrapped lines */
  function card(g, x, y, w, h, color) {
    return S("rect", { x: x, y: y, width: w, height: h, rx: 10, fill: "none", stroke: color, "stroke-width": 1.5, opacity: 0.9 }, g);
  }
  /* ================= Scene 1 — big guidance breaks naive clipping ================= */
  step("Step 1: large guidance weights push many predicted pixel values outside [-1, 1]. Clipping them flat oversaturates the image; dynamic thresholding squeezes outliers back into range instead.",
    "§2.3 · Imagen uses w = 1.35 (base) and w = 8.0 (super-resolution) — naive clipping cannot take it",
    function (g) {
      TX(g, 70, 140, "Naive clipping @ w = 8", { "font-size": 19, "font-weight": 700, fill: C.red });
      TX(g, 520, 140, "Dynamic thresholding", { "font-size": 19, "font-weight": 700, fill: C.teal });
      var raw = [0.4, 0.7, 1.1, 1.6, 2.4, 3.1, 1.8, 0.9, 0.6, 1.2, 2.0, 1.4, 0.8, 1.0, 0.5,
                 0.7, 1.3, 2.6, 1.9, 0.6, 0.9, 1.1, 0.4, 0.8, 1.5, 2.2, 1.0, 0.7, 0.5, 1.2,
                 0.6, 0.9, 1.4, 0.8];
      var baseY = 330, maxH = 150, cw = 9;
      function strip(x0, clip) {
        card(g, x0 - 16, 158, 372, 220, C.line);
        var bars = [];
        for (var i = 0; i < raw.length; i++) {
          var v = raw[i];
          var r = S("rect", { x: x0 + i * (cw + 1), y: baseY, width: cw, height: 0,
                              fill: clip ? C.grey : C.teal, rx: 1 }, g);
          bars.push(r);
        }
        return { bars: bars };
      }
      var L = strip(70, true), R = strip(520, false);
      var clipLine = S("line", { x1: 54, y1: baseY - maxH, x2: 448, y2: baseY - maxH,
                                stroke: C.red, "stroke-width": 1.5, "stroke-dasharray": "5 4" }, g);
      TX(g, 300, baseY - maxH - 8, "+1 (clip)", { "font-size": 13, fill: C.red });
      var flat = TX(g, 70, 410, "clipped bars → flat saturated color blocks", { "font-size": 15, fill: C.dim });
      var thr = TX(g, 520, 410, "s = per-image percentile → clip → ÷s", { "font-size": 15, fill: C.dim });
      TX(g, 70, 448, "out of range → pinned at ±1", { "font-size": 14, fill: C.sub });
      TX(g, 520, 448, "outliers pulled in, detail kept", { "font-size": 14, fill: C.sub });
      var t0 = 0.15;
      return { update: function (t) {
        for (var i = 0; i < raw.length; i++) {
          var hL = sub(t, t0 + 0.012 * i, t0 + 0.012 * i + 0.12);
          var over = Math.min(raw[i], 1);
          var h1 = hL * over * maxH;
          var h2 = hL * Math.min(raw[i], 1.6) / 1.6 * maxH;
          L.bars[i].setAttribute("height", h1);
          L.bars[i].setAttribute("y", baseY - h1);
          L.bars[i].setAttribute("fill", raw[i] > 1 ? C.red : C.grey);
          R.bars[i].setAttribute("height", h2);
          R.bars[i].setAttribute("y", baseY - h2);
        }
        clipLine.setAttribute("opacity", sub(t, 0.1, 0.25));
        flat.setAttribute("opacity", sub(t, 0.55, 0.7));
        thr.setAttribute("opacity", sub(t, 0.6, 0.75));
      } };
    });

  /* ================= Scene 2 — dynamic thresholding arithmetic ================= */
  step("Step 2: the reference implementation takes s = the p-th percentile of |x-prediction| per image; if s > 1 it clips the prediction to [-s, s] and divides by s, so the largest value lands exactly at 1.",
    "§2.3 & reference sampler · example strip (schematic values): s = 1.6 → every value maps into [-1, 1]",
    function (g) {
      var vals = [0.4, 0.9, 1.2, 1.8, 2.4, 3.1, 2.0, 1.0];
      var labels = ["0.4", "0.9", "1.2", "1.8", "2.4", "3.1", "2.0", "1.0"];
      var s = 1.6, cw = 74, x0 = 120, baseY = 300, maxH = 170, scale = maxH / 3.4;
      TX(g, 120, 140, "before: |x̂| per pixel", { "font-size": 17, fill: C.sub });
      var bars = [], outs = [], aft = [], lab2 = [];
      var sLine = S("line", { x1: x0 - 14, y1: baseY - s * scale, x2: x0 + 8 * (cw + 8), y2: baseY - s * scale,
                              stroke: C.orange, "stroke-width": 1.5, "stroke-dasharray": "6 4" }, g);
      var sTx = TX(g, x0 + 8 * (cw + 8) + 8, baseY - s * scale + 5, "s = 1.6", { "font-size": 15, fill: C.orange });
      for (var i = 0; i < vals.length; i++) {
        var x = x0 + i * (cw + 8);
        bars.push(S("rect", { x: x, y: baseY, width: cw, height: 0, fill: C.blue, rx: 3 }, g));
        TX(g, x + cw / 2, baseY + 24, labels[i], { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
        outs.push(S("rect", { x: x, y: baseY, width: cw, height: 0, fill: C.teal, rx: 3, opacity: 0 }, g));
        var v2 = Math.min(vals[i], s) / s;
        lab2.push(TX(g, x + cw / 2, baseY + 48, v2.toFixed(2), { "font-size": 14, fill: C.teal, "text-anchor": "middle", opacity: 0 }));
      }
      var op1 = TX(g, 120, 400, "clip to [-1.6, 1.6]:  values above s become s", { "font-size": 16, fill: C.sub });
      var op2 = TX(g, 120, 430, "÷ s:  the biggest value lands exactly at 1, the rest scale down together", { "font-size": 16, fill: C.sub });
      var oneLine = S("line", { x1: 470, y1: baseY - maxH, x2: x0 + 8 * (cw + 8), y2: baseY - maxH,
                                stroke: C.teal, "stroke-width": 1, "stroke-dasharray": "3 4", opacity: 0 }, g);
      var oneTx = TX(g, x0 + 8 * (cw + 8) + 8, baseY - maxH + 5, "max 1", { "font-size": 14, fill: C.teal, opacity: 0 });
      return { update: function (t) {
        var a = sub(t, 0.1, 0.35), b = sub(t, 0.5, 0.75);
        sLine.setAttribute("opacity", a); sTx.setAttribute("opacity", a);
        for (var i = 0; i < vals.length; i++) {
          var h = a * vals[i] * scale;
          bars[i].setAttribute("height", h);
          bars[i].setAttribute("y", baseY - h);
          var h2 = b * Math.min(vals[i], s) / s * maxH;
          outs[i].setAttribute("opacity", b);
          outs[i].setAttribute("height", h2);
          outs[i].setAttribute("y", baseY - h2);
          lab2[i].setAttribute("opacity", b);
        }
        oneLine.setAttribute("opacity", b);
        oneTx.setAttribute("opacity", b);
        op1.setAttribute("opacity", sub(t, 0.45, 0.6));
        op2.setAttribute("opacity", sub(t, 0.65, 0.8));
      } };
    });

  /* ================= Scene 3 — frozen encoder + cascade ================= */
  step("Step 3: a frozen T5-XXL encoder (4.6B) turns the prompt into embeddings once; a 2B U-Net draws 64×64, then 600M and 400M super-resolution U-Nets lift it 64→256→1024, each conditioned on the same text embeddings.",
    "§3 · image generation is decoupled from text understanding — only the image model is trained",
    function (g) {
      function box(x, y, w, h, color, title, sub1, sub2) {
        var c = card(g, x, y, w, h, color);
        var t = TX(g, x + w / 2, y + 26, title, { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
        var s1 = TX(g, x + w / 2, y + 48, sub1, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        var s2 = sub2 ? TX(g, x + w / 2, y + 66, sub2, { "font-size": 13, fill: C.dim, "text-anchor": "middle" }) : null;
        return [c, t, s1, s2];
      }
      function appear(gr, a, b) {
        return function (t) { var v = sub(t, a, b); for (var i = 0; i < gr.length; i++) gr[i].setAttribute("opacity", v); };
      }
      var prompt = box(50, 200, 150, 84, C.grey, "prompt", "\"a red panda reading\"", "in a tree, oil painting");
      var enc = box(250, 200, 170, 84, C.purple, "T5-XXL encoder", "4.6B — FROZEN", "embeddings cached");
      var base = box(470, 120, 175, 92, C.blue, "base U-Net · 2B", "64×64 diffusion", "w = 1.35");
      var sr1 = box(685, 120, 175, 92, C.blue, "SR · 600M", "64 → 256", "noise conditioning aug");
      var sr2 = box(685, 290, 175, 92, C.blue, "SR · 400M", "256 → 1024", "no self-attention");
      var img = box(470, 290, 175, 92, C.teal, "1024×1024", "photorealistic output", null);
      function arrow(x1, y1, x2, y2, color) {
        var l = S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.sub, "stroke-width": 2,
                            "marker-end": "" }, g);
        return l;
      }
      var a1 = arrow(200, 242, 250, 242);
      var a2 = arrow(420, 228, 470, 176, C.purple);
      var a3 = arrow(645, 166, 685, 166);
      var a4 = S("path", { d: "M 772 212 L 772 290", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
      var a5 = S("path", { d: "M 685 336 L 645 336", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
      var condB = S("path", { d: "M 335 284 L 335 432 L 772 432 L 772 386", stroke: C.purple, "stroke-width": 1.5,
                              "stroke-dasharray": "4 4", fill: "none" }, g);
      var condL = TX(g, 348, 414, "text embeddings condition every stage (cross-attention)", { "font-size": 14, fill: C.purple });
      var note = TX(g, 50, 468, "only the three U-Nets are trained — the text encoder is used off-the-shelf", { "font-size": 15, fill: C.dim });
      var f1 = appear(prompt, 0.05, 0.18), f2 = appear(enc, 0.18, 0.3), f3 = appear(base, 0.34, 0.46),
          f4 = appear(sr1, 0.44, 0.54), f5 = appear(sr2, 0.54, 0.64), f6 = appear(img, 0.66, 0.76);
      var arrows = [a1, a2, a3, a4, a5], cond = [condB, condL];
      return { update: function (t) {
        f1(t); f2(t); f3(t); f4(t); f5(t); f6(t);
        for (var i = 0; i < arrows.length; i++) arrows[i].setAttribute("opacity", sub(t, 0.3 + 0.08 * i, 0.4 + 0.08 * i));
        for (var j = 0; j < cond.length; j++) cond[j].setAttribute("opacity", sub(t, 0.72, 0.85));
        note.setAttribute("opacity", sub(t, 0.8, 0.92));
      } };
    });  /* ================= Scene 4 — noise conditioning augmentation ================= */
  step("Step 4: super-resolution models train on noise-augmented low-resolution images — a randomly chosen augmentation level (variance-preserving Gaussian noise) is applied to the low-resolution input, and the model is conditioned on that level, so the SR model never over-trusts clean inputs.",
    "§2.4 · noise conditioning augmentation keeps the cascade robust to imperfect low-resolution inputs",
    function (g) {
      TX(g, 90, 150, "64×64 low-res input", { "font-size": 16, fill: C.sub });
      var sq = S("rect", { x: 90, y: 170, width: 150, height: 150, rx: 6, fill: C.grey, stroke: C.line, "stroke-width": 1 }, g);
      var dots = [];
      for (var i = 0; i < 70; i++) {
        dots.push(S("circle", { cx: 98 + (i * 37) % 134, cy: 178 + (i * 53) % 134, r: 1.6,
                                fill: C.orange, opacity: 0 }, g));
      }
      var dialTx = TX(g, 90, 356, "aug level  a = ", { "font-size": 16, fill: C.ink });
      var aVal = TX(g, 190, 356, "0.00", { "font-size": 16, fill: C.orange, "font-weight": 700 });
      card(g, 90, 376, 260, 14, C.line);
      var aBar = S("rect", { x: 90, y: 376, width: 0, height: 14, rx: 4, fill: C.orange }, g);
      var mix = S("g", {}, g);
      var mixTx = TX(mix, 338, 250, "⊕ Gaussian noise", { "font-size": 16, fill: C.orange });
      var arr1 = S("path", { d: "M 250 245 L 328 245 M 482 245 L 512 245", stroke: C.sub, "stroke-width": 2, fill: "none" }, g);
      var up = TX(g, 300, 190, "upsample 64 → 256", { "font-size": 15, fill: C.sub });
      TX(g, 520, 150, "SR U-Net input (noisy)", { "font-size": 16, fill: C.sub });
      var sq2 = S("rect", { x: 520, y: 170, width: 150, height: 150, rx: 6, fill: "none", stroke: C.blue, "stroke-width": 2 }, g);
      var dots2 = [];
      for (var j = 0; j < 70; j++) {
        dots2.push(S("circle", { cx: 528 + (j * 41) % 134, cy: 178 + (j * 59) % 134, r: 1.6,
                                 fill: C.orange, opacity: 0 }, g));
      }
      TX(g, 740, 150, "training target", { "font-size": 16, fill: C.sub });
      var sq3 = S("rect", { x: 740, y: 170, width: 150, height: 150, rx: 6, fill: C.teal, stroke: C.line, "stroke-width": 1, opacity: 0.85 }, g);
      TX(g, 740, 356, "clean 256×256 image", { "font-size": 15, fill: C.sub });
      var why = TX(g, 90, 440, "why: the base model's outputs are imperfect — training only on clean upsampled images", { "font-size": 15, fill: C.dim });
      var why2 = TX(g, 90, 464, "makes the SR model brittle at inference, when its input already carries artifacts", { "font-size": 15, fill: C.dim });
      return { update: function (t) {
        var a = sub(t, 0.15, 0.6);
        var lvl = a * 0.8;
        aVal.textContent = lvl.toFixed(2);
        aBar.setAttribute("width", 260 * a);
        for (var i = 0; i < dots.length; i++) {
          dots[i].setAttribute("opacity", (i / dots.length) < a ? 0.8 : 0);
        }
        for (var j = 0; j < dots2.length; j++) {
          dots2[j].setAttribute("opacity", (j / dots2.length) < a ? 0.8 : 0);
        }
        mix.setAttribute("opacity", sub(t, 0.1, 0.25));
        arr1.setAttribute("opacity", sub(t, 0.2, 0.35));
        up.setAttribute("opacity", sub(t, 0.25, 0.4));
        why.setAttribute("opacity", sub(t, 0.65, 0.8));
        why2.setAttribute("opacity", sub(t, 0.72, 0.88));
      } };
    });

  /* ================= Scene 5 — scale the encoder, not the U-Net ================= */
  step("Step 5: the paper's scaling study: swapping in progressively larger text encoders slides the CLIP-score vs FID frontier dramatically, while growing the image U-Net barely moves it.",
    "§4.4, Fig. 4a/4b (schematic) · T5-XXL beats smaller T5s; raters prefer it over CLIP on DrawBench",
    function (g) {
      function panel(x0, title, color) {
        TX(g, x0, 140, title, { "font-size": 18, "font-weight": 700, fill: C.ink });
        var ax = S("path", { d: "M " + (x0 + 40) + " 180 L " + (x0 + 40) + " 400 L " + (x0 + 380) + " 400",
                             stroke: C.line, "stroke-width": 1.5, fill: "none" }, g);
        TX(g, x0 + 180, 430, "CLIP score (alignment) →", { "font-size": 14, fill: C.sub });
        TX(g, x0 - 2, 170, "FID ↓", { "font-size": 14, fill: C.sub });
        return ax;
      }
      panel(60, "scale the text encoder", C.purple);
      panel(520, "scale the U-Net", C.blue);
      function curve(pts, color, w) {
        var d = "M " + pts.map(function (p) { return p[0] + " " + p[1]; }).join(" L ");
        var el = S("path", { d: d, stroke: color, "stroke-width": w || 2.5, fill: "none",
                             "stroke-linecap": "round" }, g);
        var len = 600;
        el.setAttribute("stroke-dasharray", len);
        el.setAttribute("stroke-dashoffset", len);
        return el;
      }
      function draw(el, a, b) {
        return function (t) {
          var v = sub(t, a, b);
          el.setAttribute("stroke-dashoffset", 600 * (1 - v));
          el.setAttribute("opacity", v > 0 ? 1 : 0);
        };
      }
      /* left panel: frontier curves; better encoder = curve closer to bottom-right */
      var c1 = curve([[110, 195], [200, 240], [300, 285], [370, 305]], C.grey, 2);
      var c2 = curve([[120, 205], [230, 265], [330, 315], [378, 335]], C.blue, 2);
      var c3 = curve([[135, 215], [260, 290], [350, 345], [390, 365]], C.teal, 3);
      function legend(y, color, label, bold) {
        var lg = S("g", { opacity: 0 }, g);
        S("line", { x1: 262, y1: y - 4, x2: 292, y2: y - 4, stroke: color, "stroke-width": 3 }, lg);
        TX(lg, 300, y, label, { "font-size": 14, fill: bold ? C.teal : C.sub, "font-weight": bold ? 700 : 400 });
        return lg;
      }
      var l1 = legend(192, C.grey, "T5-Small", false);
      var l2 = legend(214, C.blue, "T5-Large", false);
      var l3 = legend(236, C.teal, "T5-XXL (4.6B)", true);
      /* right panel: curves nearly stacked, same direction */
      var r1 = curve([[570, 300], [660, 330], [760, 350], [830, 355]], C.grey, 2);
      var r2 = curve([[572, 304], [663, 335], [763, 354], [832, 359]], C.blue, 2);
      var r3 = curve([[574, 308], [666, 340], [766, 358], [834, 363]], C.purple, 2);
      var rnote = TX(g, 600, 240, "U-Net size barely moves the frontier", { "font-size": 14, fill: C.dim });
      var takeaway = TX(g, 60, 466, "takeaway: invest in language understanding, not in the image network", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var d1 = draw(c1, 0.1, 0.3), d2 = draw(c2, 0.22, 0.42), d3 = draw(c3, 0.34, 0.56);
      var d4 = draw(r1, 0.6, 0.72), d5 = draw(r2, 0.66, 0.78), d6 = draw(r3, 0.72, 0.84);
      return { update: function (t) {
        d1(t); d2(t); d3(t); d4(t); d5(t); d6(t);
        var o1 = sub(t, 0.5, 0.6), o2 = sub(t, 0.56, 0.66), o3 = sub(t, 0.62, 0.72);
        l1.setAttribute("opacity", o1); l2.setAttribute("opacity", o2); l3.setAttribute("opacity", o3);
        rnote.setAttribute("opacity", sub(t, 0.8, 0.9));
        takeaway.setAttribute("opacity", sub(t, 0.88, 0.98));
      } };
    });

  /* ================= Scene 6 — headline: zero-shot FID on MS-COCO ================= */
  step("Step 6: the payoff — zero-shot MS-COCO 256×256 FID-30K of 7.27, beating every prior zero-shot generator (DALL-E 2: 10.39, GLIDE: 12.24), while human raters on DrawBench prefer Imagen for alignment.",
    "Table 1 · zero-shot FID-30K (lower is better) · no COCO training data used",
    function (g) {
      var data = [["LAFITE", 26.94, C.grey], ["GLIDE", 12.24, C.blue],
                  ["DALL-E 2", 10.39, C.blue], ["Imagen", 7.27, C.teal]];
      var x0 = 170, y0 = 420, rowH = 66, maxW = 620, maxV = 26.94;
      TX(g, 170, 140, "zero-shot FID-30K · MS-COCO 256×256 (Table 1)", { "font-size": 18, "font-weight": 700, fill: C.ink });
      TX(g, 170, 166, "all models evaluated without any COCO training data", { "font-size": 14, fill: C.dim });
      var bars = [], vals = [], names = [];
      for (var i = 0; i < data.length; i++) {
        var y = 196 + i * rowH;
        names.push(TX(g, 60, y + 24, data[i][0], { "font-size": 17, "font-weight": data[i][0] === "Imagen" ? 800 : 400,
                                                   fill: data[i][0] === "Imagen" ? C.teal : C.sub }));
        bars.push(S("rect", { x: x0, y: y, width: 0, height: 34, rx: 5, fill: data[i][2] }, g));
        vals.push(TX(g, x0, y + 24, "", { "font-size": 17, "font-weight": 700,
                                          fill: data[i][0] === "Imagen" ? C.teal : C.ink }));
      }
      var hl = TX(g, 170, 480, "Imagen 7.27  <  DALL-E 2 10.39  <  GLIDE 12.24  <  LAFITE 26.94",
                  { "font-size": 17, "font-weight": 700, fill: C.teal });
      return { update: function (t) {
        for (var i = 0; i < data.length; i++) {
          var a = sub(t, 0.12 + 0.16 * i, 0.3 + 0.16 * i);
          var w = maxW * (data[i][1] / maxV) * a;
          bars[i].setAttribute("width", w);
          vals[i].setAttribute("x", x0 + w + 12);
          vals[i].textContent = a > 0.95 ? String(data[i][1]) : "";
        }
        hl.setAttribute("opacity", sub(t, 0.82, 0.95));
      } };
    });  var DUR = 2600, HOLD = 500;

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border-radius:14px;padding:8px;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Imagen: Photorealistic Text-to-Image Diffusion", { "font-size": 27, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Saharia et al. — NeurIPS 2022 · Google Research", { "font-size": 17, fill: C.sub });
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