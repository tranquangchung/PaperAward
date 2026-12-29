/* PaperAward animation — BEiT (ICLR 2022), id: beit-iclr2022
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
  function hash(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f", line: "#27313d",
    teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623", blue: "#5aa7f0"
  };
  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }

  /* Scene 1 — dVAE tokenizer invents a visual vocabulary */
  step("Stage 1: a dVAE turns every 16x16 patch into one of 8,192 visual words.",
    "Stage 1 trains the tokenizer; afterwards it is frozen and never trained again.",
    function (g) {
      TX(g, 40, 128, "Stage 1 · tokenize the image into visual words", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 70, y: 150, width: 150, height: 150, rx: 10, fill: "#16202b", stroke: C.line }, g);
      S("circle", { cx: 112, cy: 192, r: 13, fill: C.orange, opacity: 0.85 }, g);
      S("path", { d: "M 78 292 L 128 218 L 162 262 L 186 232 L 214 292 Z", fill: C.teal, opacity: 0.5 }, g);
      TX(g, 145, 330, "image 224 x 224", { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 232, y1: 225, x2: 288, y2: 225, stroke: C.sub, "stroke-width": 2 }, g);
      S("path", { d: "M 288 219 L 300 225 L 288 231 Z", fill: C.sub }, g);
      S("rect", { x: 302, y: 185, width: 156, height: 80, rx: 10, fill: "#131c26", stroke: C.blue }, g);
      TX(g, 380, 216, "dVAE encoder", { "font-size": 17, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 380, 246, "q(z | x)", { "font-size": 17, fill: C.blue, "text-anchor": "middle" });
      S("line", { x1: 470, y1: 225, x2: 540, y2: 225, stroke: C.sub, "stroke-width": 2 }, g);
      S("path", { d: "M 540 219 L 552 225 L 540 231 Z", fill: C.sub }, g);
      var cells = [], i;
      var pal = [C.teal, C.blue, C.orange, C.red, "#7c6cf0", "#3fb8af"];
      for (i = 0; i < 196; i++) {
        var col = i % 14, row = (i / 14) | 0;
        cells.push(S("rect", { x: 566 + col * 14, y: 142 + row * 14, width: 12, height: 12, rx: 2, fill: pal[(hash(i) * 6) | 0], opacity: 0.12 }, g));
      }
      TX(g, 664, 372, "14 x 14 = 196 tokens", { "font-size": 16, fill: C.sub, "text-anchor": "middle" });
      TX(g, 664, 398, "vocabulary |V| = 8,192", { "font-size": 16, fill: C.ink, "text-anchor": "middle" });
      return {
        update: function (t) {
          var n = Math.floor(ease(t) * 197);
          for (var i = 0; i < 196; i++) cells[i].setAttribute("opacity", i < n ? 0.9 : 0.12);
        }
      };
    });

  /* Scene 2 — blockwise masking hides 40% in rectangles */
  step("40% of the 196 patches are hidden in contiguous blocks and replaced by e_[M].",
    "Hidden patches lose all content and share one learnable embedding e_[M].",
    function (g) {
      TX(g, 40, 128, "Blockwise masking (Algorithm 1)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var i, col, row;
      for (i = 0; i < 196; i++) {
        col = i % 14; row = (i / 14) | 0;
        S("rect", { x: 140 + col * 14, y: 140 + row * 14, width: 12, height: 12, rx: 2, fill: "#2b3947" }, g);
      }
      var blocks = [
        { x: 154, y: 154, w: 70, h: 70, n: 25 },
        { x: 252, y: 224, w: 70, h: 84, n: 30 },
        { x: 168, y: 252, w: 56, h: 84, n: 24 }
      ];
      var overlays = blocks.map(function (b) {
        var r = S("rect", { x: b.x, y: b.y, width: b.w, height: b.h, rx: 3, fill: "#2a1620", stroke: C.red, "stroke-width": 1.5, opacity: 0 }, g);
        var m = TX(g, b.x + b.w / 2, b.y + b.h / 2 + 5, "[M]", { "font-size": 14, "font-weight": 700, fill: C.red, "text-anchor": "middle", opacity: 0 });
        return [r, m];
      });
      S("rect", { x: 430, y: 140, width: 480, height: 200, rx: 10, fill: "#131c26", stroke: C.line }, g);
      TX(g, 452, 172, "why blocks, not single patches", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 452, 202, "1. sample area  s ~ Rand(16, 0.4N - |M|)", { "font-size": 15, fill: C.sub });
      TX(g, 452, 230, "2. sample aspect  r ~ Rand(0.3, 1/0.3)", { "font-size": 15, fill: C.sub });
      TX(g, 452, 258, "3. width a = sqrt(s*r),  height b = sqrt(s/r)", { "font-size": 15, fill: C.sub });
      TX(g, 452, 286, "4. repeat until |M| > 0.4 * 196 = 78.4", { "font-size": 15, fill: C.sub });
      TX(g, 452, 314, "5. every hidden patch -> shared e_[M]", { "font-size": 15, fill: C.teal });
      var counters = [
        { x: 200, c: C.red, label: "patches masked" },
        { x: 480, c: C.teal, label: "patches visible" },
        { x: 760, c: C.orange, label: "mask ratio" }
      ].map(function (d) {
        var v = TX(g, d.x, 442, "0", { "font-size": 38, "font-weight": 800, fill: d.c, "text-anchor": "middle" });
        TX(g, d.x, 468, d.label, { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
        return v;
      });
      return {
        update: function (t) {
          var stage = t < 0.25 ? 0 : t < 0.5 ? 1 : t < 0.75 ? 2 : 3;
          for (var j = 0; j < 3; j++) {
            var on = stage > j ? 1 : 0;
            overlays[j][0].setAttribute("opacity", on);
            overlays[j][1].setAttribute("opacity", on);
          }
          var m = [0, 25, 55, 79][stage];
          counters[0].textContent = String(m);
          counters[1].textContent = String(196 - m);
          counters[2].textContent = stage === 3 ? "40%" : "...";
        }
      };
    });

  /* Scene 3 — ViT encoder: [S] + patch embeddings + positions through 12 layers */
  step("The ViT mixes visible patches, mask tokens, [S] and positions through 12 layers.",
    "Self-attention mixes every patch with every other - context is global.",
    function (g) {
      TX(g, 40, 128, "ViT-Base encoder · 12 layers · D = 768 · 12 heads", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 70, y: 170, width: 52, height: 52, rx: 8, fill: "#131c26", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 96, 202, "[S]", { "font-size": 17, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var sq = [], i;
      for (i = 0; i < 8; i++) {
        var masked = (i === 2 || i === 3 || i === 6);
        sq.push(S("rect", { x: 140 + i * 30, y: 170, width: 24, height: 24, rx: 5, fill: masked ? "#39424e" : "#1d3a52", stroke: masked ? C.red : C.line }, g));
      }
      TX(g, 400, 192, "...", { "font-size": 22, fill: C.sub });
      TX(g, 70, 252, "196 patch embeddings (+ 1D positional embedding)", { "font-size": 15, fill: C.sub });
      TX(g, 70, 276, "red = the 79 hidden patches, all holding e_[M]", { "font-size": 15, fill: C.red });
      S("line", { x1: 430, y1: 196, x2: 545, y2: 196, stroke: C.sub, "stroke-width": 2 }, g);
      S("path", { d: "M 545 190 L 557 196 L 545 202 Z", fill: C.sub }, g);
      var layers = [];
      for (i = 0; i < 12; i++) {
        layers.push(S("rect", { x: 560, y: 138 + i * 19, width: 150, height: 15, rx: 4, fill: "#131c26", stroke: C.line }, g));
      }
      TX(g, 635, 388, "x12 layers · FFN 3072", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 718, y1: 196, x2: 775, y2: 196, stroke: C.sub, "stroke-width": 2 }, g);
      S("path", { d: "M 775 190 L 787 196 L 775 202 Z", fill: C.sub }, g);
      TX(g, 800, 170, "h1...h196", { "font-size": 17, "font-weight": 700, fill: C.ink });
      TX(g, 800, 196, "(layer L)", { "font-size": 15, fill: C.sub });
      TX(g, 800, 230, "MIM head reads", { "font-size": 14, fill: C.dim });
      TX(g, 800, 250, "only the 79", { "font-size": 14, fill: C.dim });
      TX(g, 800, 270, "masked ones", { "font-size": 14, fill: C.dim });
      return {
        update: function (t) {
          var lit = Math.floor(ease(t) * 13);
          for (var i = 0; i < 12; i++) {
            var on = i < lit;
            layers[i].setAttribute("fill", on ? "#153c33" : "#131c26");
            layers[i].setAttribute("stroke", on ? C.teal : C.line);
          }
        }
      };
    });

  /* Scene 4 — MIM head: linear + softmax over 8,192 words */
  step("A linear head + softmax over 8,192 words scores each masked position.",
    "One softmax over 8,192 words for each of the 79 hidden patches per image.",
    function (g) {
      TX(g, 40, 128, "Masked image modeling — predict the hidden word", { "font-size": 20, "font-weight": 700, fill: C.ink });
      S("rect", { x: 70, y: 150, width: 76, height: 62, rx: 8, fill: "#2a1620", stroke: C.red }, g);
      TX(g, 108, 178, "e_[M]", { "font-size": 16, "font-weight": 700, fill: C.red, "text-anchor": "middle" });
      TX(g, 108, 232, "+ position", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      S("line", { x1: 108, y1: 246, x2: 108, y2: 268, stroke: C.sub, "stroke-width": 2 }, g);
      S("path", { d: "M 102 268 L 108 280 L 114 268 Z", fill: C.sub }, g);
      S("rect", { x: 60, y: 282, width: 240, height: 66, rx: 8, fill: "#131c26", stroke: C.blue }, g);
      TX(g, 180, 310, "linear head", { "font-size": 16, "font-weight": 700, fill: C.ink, "text-anchor": "middle" });
      TX(g, 180, 336, "W_c h_i + b_c", { "font-size": 16, fill: C.blue, "text-anchor": "middle" });
      S("line", { x1: 108, y1: 348, x2: 108, y2: 366, stroke: C.sub, "stroke-width": 2 }, g);
      var bars = [], i;
      for (i = 0; i < 6; i++) {
        var h = 18 + hash(i * 3 + 7) * 44;
        bars.push(S("rect", { x: 62 + i * 30, y: 418 - h, width: 22, height: h, rx: 3, fill: i === 1 ? C.teal : "#2b3947" }, g));
      }
      S("line", { x1: 56, y1: 418, x2: 250, y2: 418, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 280, 396, "softmax over", { "font-size": 14, fill: C.sub });
      TX(g, 280, 416, "|V| = 8,192", { "font-size": 14, fill: C.sub });
      TX(g, 280, 436, "words (+8,186)", { "font-size": 13, fill: C.dim });
      S("rect", { x: 520, y: 142, width: 390, height: 296, rx: 10, fill: "#131c26", stroke: C.line }, g);
      TX(g, 544, 174, "training loss (cross-entropy)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      S("line", { x1: 552, y1: 196, x2: 552, y2: 396, stroke: C.dim, "stroke-width": 1.5 }, g);
      S("line", { x1: 552, y1: 396, x2: 884, y2: 396, stroke: C.dim, "stroke-width": 1.5 }, g);
      TX(g, 566, 214, "untrained: ln 8,192 = 9.01 nats", { "font-size": 14, fill: C.orange });
      TX(g, 600, 236, "(uniform over 8,192 words)", { "font-size": 13, fill: C.dim });
      TX(g, 566, 388, "training steps", { "font-size": 13, fill: C.dim });
      TX(g, 884, 236, "learned", { "font-size": 14, fill: C.teal, "text-anchor": "end" });
      TX(g, 884, 256, "structure", { "font-size": 14, fill: C.teal, "text-anchor": "end" });
      var curve = S("path", { d: "", fill: "none", stroke: C.teal, "stroke-width": 2.5 }, g);
      var dot = S("circle", { cx: 552, cy: 200, r: 4, fill: C.teal, opacity: 0 }, g);
      return {
        update: function (t) {
          var n = Math.floor(ease(t) * 40), d = "", px = 0, py = 0;
          for (var i = 0; i <= n; i++) {
            var u = i / 40;
            px = 556 + u * 320;
            py = 208 + 168 * (1 - Math.exp(-3.2 * u));
            d += (i === 0 ? "M " : " L ") + px.toFixed(1) + " " + py.toFixed(1);
          }
          curve.setAttribute("d", n > 0 ? d : "");
          dot.setAttribute("cx", px); dot.setAttribute("cy", py);
          dot.setAttribute("opacity", n > 0 && n < 40 ? 1 : 0);
        }
      };
    });

  /* Scene 5 — two stages, one ELBO */
  step("Stage 1 trains the tokenizer; stage 2 trains only the ViT via the MIM objective.",
    "Equations (2)-(3): with an argmax posterior, the ELBO's KL term IS MIM.",
    function (g) {
      TX(g, 40, 128, "Two stages, one variational objective", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var b1 = S("rect", { x: 70, y: 150, width: 360, height: 190, rx: 12, fill: "#131c26", stroke: C.blue, "stroke-width": 2 }, g);
      TX(g, 94, 186, "Stage 1 — the tokenizer", { "font-size": 18, "font-weight": 700, fill: C.blue });
      TX(g, 94, 220, "encoder q(z|x) + decoder p(x|z)", { "font-size": 15, fill: C.sub });
      TX(g, 94, 248, "Gumbel-softmax, uniform prior p(z)", { "font-size": 15, fill: C.sub });
      TX(g, 94, 276, "objective: ELBO reconstruction term", { "font-size": 15, fill: C.sub });
      TX(g, 94, 304, "1.2M ImageNet-1K images (no labels)", { "font-size": 15, fill: C.sub });
      S("line", { x1: 440, y1: 240, x2: 505, y2: 240, stroke: C.sub, "stroke-width": 2 }, g);
      S("path", { d: "M 505 234 L 517 240 L 505 246 Z", fill: C.sub }, g);
      var badge = S("rect", { x: 444, y: 200, width: 70, height: 26, rx: 13, fill: "#0e1217", stroke: C.teal, "stroke-width": 2 }, g);
      TX(g, 479, 218, "freeze", { "font-size": 14, "font-weight": 700, fill: C.teal, "text-anchor": "middle" });
      var b2 = S("rect", { x: 530, y: 150, width: 360, height: 190, rx: 12, fill: "#131c26", stroke: C.line, "stroke-width": 2 }, g);
      TX(g, 554, 186, "Stage 2 — the ViT", { "font-size": 18, "font-weight": 700, fill: C.teal });
      TX(g, 554, 220, "targets: frozen dVAE token ids", { "font-size": 15, fill: C.sub });
      TX(g, 554, 248, "train p_MIM on masked images x^M", { "font-size": 15, fill: C.sub });
      TX(g, 554, 276, "objective: ELBO KL term = MIM", { "font-size": 15, fill: C.teal });
      TX(g, 554, 304, "ViT-Base: 12 layers, D = 768", { "font-size": 15, fill: C.sub });
      TX(g, 70, 380, "Stage 2 never touches the tokenizer — and 500k steps of it beat every from-scratch ViT.", { "font-size": 16, fill: C.sub });
      return {
        update: function (t) {
          var s1 = t < 0.5;
          b1.setAttribute("stroke-width", s1 ? 3 : 1.5);
          b1.setAttribute("stroke", s1 ? C.blue : C.line);
          b2.setAttribute("stroke-width", s1 ? 1.5 : 3);
          b2.setAttribute("stroke", s1 ? C.line : C.teal);
          badge.setAttribute("opacity", s1 ? 0.3 : 1);
        }
      };
    });

  /* Scene 6 — headline: ImageNet-1K top-1 (Table 1) */
  step("BEiT-384-L reaches 86.3% ImageNet top-1 - no labels used in pre-training.",
    "BEiT-384-L: 86.3% - above supervised IN-22K ViT-L (85.2%), with zero labels.",
    function (g) {
      TX(g, 40, 128, "ImageNet-1K fine-tuning — top-1 accuracy (Table 1)", { "font-size": 20, "font-weight": 700, fill: C.ink });
      var data = [
        { name: "DeiT-B", v: 81.8, c: C.sub },
        { name: "MoCo v3-B", v: 83.2, c: C.blue },
        { name: "BEiT-B", v: 83.2, c: C.teal },
        { name: "BEiT-384-B", v: 84.6, c: C.teal },
        { name: "BEiT-L", v: 85.2, c: C.orange },
        { name: "BEiT-384-L", v: 86.3, c: C.orange }
      ];
      S("line", { x1: 60, y1: 360, x2: 900, y2: 360, stroke: C.line, "stroke-width": 1.5 }, g);
      var bars = [], vals = [], i;
      for (i = 0; i < 6; i++) {
        var d = data[i], cx = 143 + i * 140;
        bars.push(S("rect", { x: cx - 48, y: 360, width: 96, height: 0, rx: 4, fill: d.c }, g));
        vals.push(TX(g, cx, 350, String(d.v), { "font-size": 18, "font-weight": 800, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        TX(g, cx, 384, d.name, { "font-size": 14, fill: C.sub, "text-anchor": "middle" });
      }
      TX(g, 60, 410, "gray = supervised, from scratch   ·   blue = MoCo v3   ·   teal / orange = BEiT (no labels)", { "font-size": 15, fill: C.dim });
      TX(g, 900, 410, "axis from 75%", { "font-size": 13, fill: C.dim, "text-anchor": "end" });
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < 6; i++) {
            var h = (data[i].v - 75) * 10 * e;
            bars[i].setAttribute("y", 360 - h);
            bars[i].setAttribute("height", h);
            vals[i].setAttribute("y", 350 - (data[i].v - 75) * 10 * e);
            vals[i].setAttribute("opacity", e > 0.7 ? 1 : 0);
          }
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
    TX(svg, 40, 54, "How BEiT pre-trains a vision Transformer", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "BERT for images: dVAE tokens, 40% blockwise masking, 86.3% ImageNet - ViT-Large 384.", { "font-size": 17, fill: C.sub });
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