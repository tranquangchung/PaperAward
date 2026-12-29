/* PaperAward animation — DALL-E Zero-Shot Text-to-Image (ICML 2021), id: dalle-icml2021
   Engine: vanilla JS + inline SVG, no libraries. 6 scenes. */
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
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0", purple: "#a78bfa"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  function arrow(g, x1, y1, x2, y2, col) {
    var ag = S("g", {}, g);
    S("line", { x1: x1, y1: y1, x2: x2 - 10, y2: y2, stroke: col || C.sub, "stroke-width": 2 }, ag);
    S("path", { d: "M " + (x2 - 12) + " " + (y2 - 6) + " L " + x2 + " " + y2 + " L " + (x2 - 12) + " " + (y2 + 6) + " Z", fill: col || C.sub }, ag);
    return ag;
  }

  /* Scene 1 — the two-stage pipeline in one view */
  step("DALL-E: stage 1 turns images into tokens, stage 2 is a plain autoregressive transformer.",
    "250M text-image pairs · 12B parameters · zero-shot: never trained on MS-COCO.",
    function (g) {
      TX(g, 40, 128, "One model, one token stream — text and picture share a vocabulary", { "font-size": 20, "font-weight": 700, fill: C.ink });
      /* caption */
      S("rect", { x: 40, y: 160, width: 280, height: 64, rx: 8, fill: "#131c26", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 180, 188, "“A red cube melting into", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 180, 208, "a blue puddle”", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      arrow(g, 320, 192, 396, 192, C.blue);
      S("rect", { x: 396, y: 160, width: 190, height: 64, rx: 8, fill: "#131c26", stroke: C.line }, g);
      TX(g, 491, 188, "BPE encoder", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 491, 210, "16,384-word vocab · ≤256", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* image */
      S("rect", { x: 40, y: 300, width: 280, height: 130, rx: 8, fill: "#121a23", stroke: C.line }, g);
      S("circle", { cx: 120, cy: 350, r: 34, fill: C.red, opacity: 0.8 }, g);
      S("ellipse", { cx: 220, cy: 398, rx: 58, ry: 16, fill: C.blue, opacity: 0.75 }, g);
      TX(g, 180, 452, "256 × 256 image", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 320, 365, 396, 365, C.orange);
      S("rect", { x: 396, y: 320, width: 190, height: 90, rx: 8, fill: "#131c26", stroke: C.line }, g);
      TX(g, 491, 352, "dVAE encoder", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 491, 376, "8192-code visual vocab", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      TX(g, 491, 396, "32 × 32 tokens", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      /* transformer */
      var tr = S("g", { opacity: 0 }, g);
      S("rect", { x: 650, y: 220, width: 270, height: 150, rx: 12, fill: "#131c26", stroke: C.teal, "stroke-width": 2 }, tr);
      TX(g, 785, 268, "sparse transformer", { "font-size": 18, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 785, 296, "12B parameters · 64 layers", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 785, 320, "62 heads · dim 64 per head", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      TX(g, 785, 348, "next-token prediction", { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      var a1 = arrow(g, 586, 192, 660, 250, C.blue);
      var a2 = arrow(g, 586, 365, 660, 340, C.orange);
      var note = TX(g, 40, 478, "Both stages feed the same sequence: up to 256 words + 1024 picture tokens.", { "font-size": 15, fill: C.sub });
      a1.setAttribute("opacity", 0); a2.setAttribute("opacity", 0); note.setAttribute("opacity", 0);
      return {
        update: function (t) {
          tr.setAttribute("opacity", t > 0.45 ? ease((t - 0.45) / 0.3) : 0);
          a1.setAttribute("opacity", t > 0.2 ? 1 : 0);
          a2.setAttribute("opacity", t > 0.3 ? 1 : 0);
          note.setAttribute("opacity", t > 0.6 ? 1 : 0);
        }
      };
    });

  /* Scene 2 — stage 1: dVAE compresses pixels into a visual vocabulary */
  step("The dVAE compresses each 256x256x3 image into a 32x32 grid of discrete codes.",
    "196,608 pixel values → 1024 tokens — a 192x reduction; images become “words” a LM can say.",
    function (g) {
      TX(g, 40, 128, "Stage 1 — dVAE: the image becomes 1024 picture-words", { "font-size": 20, "font-weight": 700, fill: C.ink });
      /* input image */
      var X = 60, Y = 170, W = 260, H = 260;
      S("rect", { x: X, y: Y, width: W, height: H, rx: 8, fill: "#121a23", stroke: C.line }, g);
      var rnd = mulberry32(42);
      for (var i = 0; i < 40; i++) {
        S("rect", {
          x: X + 8 + rnd() * (W - 30), y: Y + 8 + rnd() * (H - 30),
          width: 6 + rnd() * 22, height: 6 + rnd() * 22,
          fill: [C.teal, C.orange, C.blue, C.red][i % 4], opacity: 0.35
        }, g);
      }
      TX(g, X + W / 2, Y + H + 30, "256 × 256 × 3 = 196,608 values", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 340, 300, 430, 300, C.orange);
      /* codebook */
      S("rect", { x: 430, y: 250, width: 150, height: 100, rx: 10, fill: "#131c26", stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, 505, 292, "codebook", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 505, 318, "8192 symbols", { "font-size": 15, fill: C.purple, "text-anchor": "middle" });
      arrow(g, 580, 300, 650, 300, C.teal);
      /* token grid 32x32 shown as 16x16 */
      var cells = [], GX = 655, GY = 185, CS = 15;
      for (var r = 0; r < 16; r++) {
        for (var c = 0; c < 16; c++) {
          cells.push(S("rect", {
            x: GX + c * CS, y: GY + r * CS, width: CS - 2, height: CS - 2, rx: 2,
            fill: [C.teal, C.orange, C.blue, C.red, C.purple][Math.floor(rnd() * 5)], opacity: 0
          }, g));
        }
      }
      TX(g, GX + 16 * CS / 2, GY + 16 * CS + 30, "32 × 32 = 1024 tokens", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      var big = S("g", { opacity: 0 }, g);
      TX(big, 505, 400, "192x", { "font-size": 34, "font-weight": 800, fill: C.orange, "text-anchor": "middle" });
      TX(big, 505, 428, "fewer values", { "font-size": 17, fill: C.orange, "text-anchor": "middle" });
      return {
        update: function (t) {
          var n = Math.floor(ease(t) * cells.length);
          for (var i = 0; i < cells.length; i++) cells[i].setAttribute("opacity", i < n ? 0.85 : 0);
          big.setAttribute("opacity", t > 0.8 ? 1 : 0);
        }
      };
    });

  /* Scene 3 — stage 2: one sparse transformer over the joint token stream */
  step("Stage 2 trains one transformer to predict the next token — word or picture-word.",
    "Row, column, row, row mask cycles keep attention affordable; text uses a causal mask.",
    function (g) {
      TX(g, 40, 128, "Stage 2 — autoregressive transformer over 256 words + 1024 picture-words", { "font-size": 20, "font-weight": 700, fill: C.ink });
      /* token stream */
      var words = [], toks = [], i;
      for (i = 0; i < 8; i++) words.push(S("rect", { x: 60 + i * 34, y: 170, width: 30, height: 40, rx: 5, fill: "#16304d", stroke: C.blue }, g));
      var rnd = mulberry32(5);
      for (i = 0; i < 30; i++) toks.push(S("rect", { x: 344 + (i % 10) * 36, y: 170 + Math.floor(i / 10) * 46, width: 32, height: 40, rx: 5, fill: "#123528", stroke: C.teal }, g));
      TX(g, 196, 246, "BPE words ≤256", { "font-size": 14, fill: C.blue, "text-anchor": "middle" });
      TX(g, 522, 326, "dVAE tokens 1024", { "font-size": 14, fill: C.teal, "text-anchor": "middle" });
      TX(g, 322, 196, "+", { "font-size": 26, "font-weight": 800, fill: C.ink });
      /* mask cycling */
      var masks = [
        ["row mask", "each row attends to itself + all text"],
        ["column mask", "each column attends to itself + all text"],
        ["row mask", "repeat: row, column, row, row …"],
        ["conv mask", "final layer: 3x3 convolutional mask"]
      ];
      var mTx = TX(g, 40, 330, "", { "font-size": 17, "font-weight": 700, fill: C.orange });
      var mSub = TX(g, 40, 356, "", { "font-size": 15, fill: C.sub });
      var hi = [];
      for (i = 0; i < 3; i++) hi.push(S("rect", { x: 344, y: 170, width: 32, height: 40, rx: 5, fill: C.orange, opacity: 0 }, g));
      /* transformer stack */
      var stack = S("g", { opacity: 0 }, g);
      S("rect", { x: 720, y: 150, width: 200, height: 130, rx: 10, fill: "#131c26", stroke: C.purple, "stroke-width": 2 }, stack);
      TX(g, 820, 195, "64 layers", { "font-size": 20, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      TX(g, 820, 222, "62 self-attention heads", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(g, 820, 246, "12B params total", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      var loss = TX(g, 40, 420, "", { "font-size": 16, fill: C.sub });
      TX(g, 40, 452, "Training: cross-entropy on the next token (words + picture-words), 12B params.", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          stack.setAttribute("opacity", ease(t * 3));
          var m = Math.floor(t * 4) % 4;
          mTx.textContent = "mask: " + masks[m][0];
          mSub.textContent = masks[m][1];
          for (var k = 0; k < 3; k++) {
            var on = (m === 0 || m === 2) ? (k === m % 3) : (m === 1 ? k === 1 : k === 2);
            hi[k].setAttribute("opacity", on ? 0.5 : 0);
          }
          loss.textContent = "P(next token | all previous) — same objective as a language model.";
        }
      };
    });

  /* Scene 4 — inference: sample tokens one by one at temperature 1 */
  step("To draw an image the model samples picture-tokens one at a time, then the dVAE decodes.",
    "Temperature 1 keeps samples diverse — which is exactly why reranking comes next.",
    function (g) {
      TX(g, 40, 128, "Sampling: 1024 picture-tokens, decoded by the dVAE at the end", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 60, y: 160, width: 240, height: 56, rx: 8, fill: "#131c26", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 180, 184, "caption in", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 180, 204, "≤256 BPE tokens", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var cells = [], i;
      var rnd = mulberry32(99);
      var pal = [C.teal, C.orange, C.blue, C.red, C.purple];
      for (var r = 0; r < 12; r++) {
        for (var c = 0; c < 12; c++) {
          cells.push({ e: S("rect", { x: 360 + c * 22, y: 150 + r * 22, width: 20, height: 20, rx: 3, fill: pal[Math.floor(rnd() * 5)], opacity: 0 }, g), row: r });
        }
      }
      var cnt = TX(g, 492, 448, "0 / 144 tokens sampled", { "font-size": 15, fill: C.teal, "text-anchor": "middle" });
      arrow(g, 640, 280, 700, 280, C.orange);
      S("rect", { x: 705, y: 190, width: 200, height: 180, rx: 10, fill: "#121a23", stroke: C.line }, g);
      var img = S("g", { opacity: 0 }, g);
      S("circle", { cx: 770, cy: 250, r: 30, fill: C.red, opacity: 0.85 }, img);
      S("ellipse", { cx: 830, cy: 320, rx: 46, ry: 14, fill: C.blue, opacity: 0.8 }, img);
      TX(g, 805, 396, "dVAE decoder → image", { "font-size": 14, fill: C.ink, "text-anchor": "middle" });
      TX(g, 60, 300, "row by row,", { "font-size": 16, fill: C.sub });
      TX(g, 60, 324, "left to right:", { "font-size": 16, fill: C.sub });
      TX(g, 60, 360, "each cell samples", { "font-size": 15, fill: C.dim });
      TX(g, 60, 382, "from 8192 codes,", { "font-size": 15, fill: C.dim });
      TX(g, 60, 404, "conditioned on the", { "font-size": 15, fill: C.dim });
      TX(g, 60, 426, "caption + past tokens", { "font-size": 15, fill: C.dim });
      return {
        update: function (t) {
          var n = Math.floor(ease(t) * cells.length);
          for (var k = 0; k < cells.length; k++) cells[k].e.setAttribute("opacity", k < n ? 0.9 : 0);
          cnt.textContent = n + " / " + cells.length + " tokens sampled";
          img.setAttribute("opacity", t > 0.92 ? 1 : 0);
        }
      };
    });

  /* Scene 5 — reranking: draw N=512 samples, keep the CLIP argmax */
  step("Inference trick: draw many candidates at temperature 1 and keep the one CLIP likes best.",
    "FID and IS keep improving up to N=32 candidates, then returns diminish.",
    function (g) {
      TX(g, 40, 128, "Reranking — spend compute at inference, not at training", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var rnd = mulberry32(2021);
      var dots = [], i;
      for (i = 0; i < 160; i++) {
        dots.push(S("circle", {
          cx: 80 + rnd() * 240, cy: 170 + rnd() * 220, r: 3.4,
          fill: pal0(rnd), opacity: 0
        }, g));
      }
      function pal0(r) { var p = [C.teal, C.orange, C.blue, C.red]; return p[Math.floor(r() * 4)]; }
      TX(g, 200, 430, "512 candidate images", { "font-size": 15, fill: C.sub, "text-anchor": "middle" });
      TX(g, 200, 452, "(all at temperature 1)", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      arrow(g, 350, 280, 430, 280, C.purple);
      S("rect", { x: 435, y: 230, width: 150, height: 100, rx: 10, fill: "#131c26", stroke: C.purple, "stroke-width": 2 }, g);
      TX(g, 510, 272, "CLIP", { "font-size": 20, "font-weight": 800, fill: C.purple, "text-anchor": "middle" });
      TX(g, 510, 298, "caption↔image score", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      arrow(g, 585, 280, 655, 280, C.orange);
      /* bars */
      var bars = [], vals = [], labels = ["8", "16", "32", "128", "512"], heights = [30, 55, 78, 84, 86];
      for (i = 0; i < 5; i++) {
        var bx = 675 + i * 50, bh = heights[i];
        bars.push(S("rect", { x: bx, y: 400, width: 34, height: 0, rx: 4, fill: i === 2 ? C.teal : "#2b4a66" }, g));
        vals.push(TX(g, bx + 17, 396, "", { "font-size": 13, fill: C.dim, "text-anchor": "middle" }));
        TX(g, bx + 17, 424, "N=" + labels[i], { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 785, 452, "quality vs N", { "font-size": 13, fill: C.dim, "text-anchor": "middle" });
      var best = S("g", { opacity: 0 }, g);
      S("rect", { x: 700, y: 150, width: 210, height: 64, rx: 8, fill: "#123528", stroke: C.teal, "stroke-width": 2 }, best);
      TX(best, 805, 178, "argmax kept + decoded", { "font-size": 15, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      TX(best, 805, 200, "by the dVAE decoder", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      return {
        update: function (t) {
          var n = Math.floor(ease(Math.min(t * 1.6, 1)) * dots.length);
          for (var k = 0; k < dots.length; k++) dots[k].setAttribute("opacity", k < n ? 0.8 : 0);
          for (var j = 0; j < 5; j++) {
            var bt = clamp((t - 0.35 - j * 0.1) / 0.15, 0, 1);
            var h = heights[j] * ease(bt);
            bars[j].setAttribute("height", h);
            bars[j].setAttribute("y", 400 - h);
            vals[j].textContent = bt > 0.9 ? "✓" : "";
            vals[j].setAttribute("y", 400 - h - 6);
          }
          best.setAttribute("opacity", t > 0.85 ? 1 : 0);
        }
      };
    });

  /* Scene 6 — headline results */
  step("Headline: humans pick DALL-E images over GANs 90% of the time on MS-COCO.",
    "90.0% most realistic · 93.3% best caption match — against DF-GAN's best-of-five.",
    function (g) {
      TX(g, 40, 128, "Human evaluation (Fig. 7) — zero-shot, no MS-COCO training", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var data = [
        { l: "DALL-E most realistic", v: 90.0, c: C.teal },
        { l: "DALL-E best caption match", v: 93.3, c: C.blue },
        { l: "DF-GAN (best baseline)", v: 9.9, c: "#2b4a66" }
      ];
      var bars = [], vals = [];
      for (var i = 0; i < 3; i++) {
        var by = 180 + i * 90;
        TX(g, 60, by - 10, data[i].l, { "font-size": 16, fill: C.ink });
        bars.push(S("rect", { x: 60, y: by, width: 0, height: 40, rx: 6, fill: data[i].c }, g));
        vals.push(TX(g, 60, by + 66, "", { "font-size": 17, "font-weight": 800, fill: data[i].c }));
      }
      S("line", { x1: 60, y1: 160, x2: 60, y2: 440, stroke: C.line, "stroke-width": 1 }, g);
      TX(g, 700, 200, "also on MS-COCO:", { "font-size": 15, "font-weight": 700, fill: C.sub });
      TX(g, 700, 228, "· FID within 2 points of supervised", { "font-size": 14, fill: C.sub });
      TX(g, 700, 252, "   GANs trained on COCO captions", { "font-size": 14, fill: C.dim });
      TX(g, 700, 282, "· highest Inception Score at", { "font-size": 14, fill: C.sub });
      TX(g, 700, 306, "   blur radius ≥ 2", { "font-size": 14, fill: C.dim });
      TX(g, 700, 336, "· same story on CUB birds,", { "font-size": 14, fill: C.sub });
      TX(g, 700, 360, "   ~40 FID points ahead", { "font-size": 14, fill: C.dim });
      var star = S("g", { opacity: 0 }, g);
      TX(star, 700, 414, "zero-shot ≠ worse:", { "font-size": 16, "font-weight": 700, fill: C.orange });
      TX(star, 700, 438, "it generalizes.", { "font-size": 16, "font-weight": 700, fill: C.orange });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 3; i++) {
            bars[i].setAttribute("width", data[i].v / 100 * 560 * e);
            vals[i].textContent = data[i].v.toFixed(1) + "%";
            vals[i].setAttribute("x", 70 + data[i].v / 100 * 560 * e);
            vals[i].setAttribute("opacity", e > 0.8 ? 1 : 0);
          }
          star.setAttribute("opacity", t > 0.85 ? 1 : 0);
        }
      };
    });

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "How DALL-E generates images from text", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "A 12B-parameter transformer says 1024 picture-words per image — 90% human preference on COCO.", { "font-size": 17, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, svg);
      return { g: g, api: st.build(g) };
    });
    var st = document.createElement("style");
    st.textContent =
      ".pwa-ctl{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px}" +
      ".pwa-ctl button{min-height:44px;padding:10px 20px;font-size:16px;font-weight:700;line-height:1;border:0;border-radius:10px;cursor:pointer;font-family:inherit;transition:filter .15s ease}" +
      ".pwa-ctl button:hover{filter:brightness(1.15)}" +
      ".pwa-ctl button:active{transform:translateY(1px)}" +
      ".pwa-ctl button:focus-visible{outline:3px solid #ffffff;outline-offset:2px}" +
      ".pwa-ctl .pwa-nav{background:#3b82f6;color:#ffffff}" +
      ".pwa-ctl .pwa-play{background:#2dd4bf;color:#04231c}";
    root.appendChild(st);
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