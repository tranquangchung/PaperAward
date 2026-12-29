/* Florence: A New Foundation Model for Computer Vision
 * (Yuan, Chen, Chen, Codella, Dai, Gao, Hu, Huang, Li, Li, Liu, Liu et al. - arXiv 2021):
 * one vision foundation model pretrained on 900M web image-text pairs (FLD-900M)
 * with unified image-text contrastive learning (UniCL), then adapted across
 * space (detection), time (video) and modality (V+L, VQA).

 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/florence-arxiv2021.js"></script>
 *        PaperAnim.mount(document.getElementById('stage'));
 * Optional: ?step=N (1-based) in the page URL opens the animation paused on that step.
 */
(function () {
  function cl01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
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
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; }
    };
  }
  function legend(parent, items, y, x0) {
    var x = x0 || 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- scene 1: three axes ---------- */
  step("The task space Florence targets: three axes from one representation",
    "Space (scenes to objects), time (images to videos), modality (RGB to text, depth, audio)",
    function (g) {
      var frac = function (x) { return x - Math.floor(x); };
      var cards = [
        { x: 60, c: C.teal, head: "SPACE", a: "scenes (classification)", b: "objects (detection)" },
        { x: 360, c: C.orange, head: "TIME", a: "images", b: "videos" },
        { x: 660, c: C.blue, head: "MODALITY", a: "RGB pixels", b: "captions, VQA, depth" }
      ];
      var dots = [];
      for (var i = 0; i < 3; i++) {
        var cd = cards[i];
        S("rect", { x: cd.x, y: 140, width: 240, height: 250, rx: 10, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, g);
        TX(g, cd.x + 120, 172, cd.head, { "font-size": 16, "font-weight": 800, fill: cd.c, "text-anchor": "middle" });
        S("rect", { x: cd.x + 20, y: 196, width: 200, height: 48, rx: 6, fill: "#182029", stroke: C.sub, "stroke-width": 1 }, g);
        TX(g, cd.x + 120, 225, cd.a, { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
        S("line", { x1: cd.x + 120, y1: 248, x2: cd.x + 120, y2: 284, stroke: cd.c, "stroke-width": 1.6 }, g);
        S("polygon", { points: (cd.x + 120) + ",290 " + (cd.x + 114) + ",278 " + (cd.x + 126) + ",278", fill: cd.c }, g);
        dots.push(S("circle", { cx: cd.x + 120, cy: 252, r: 4, fill: cd.c }, g));
        S("rect", { x: cd.x + 20, y: 294, width: 200, height: 48, rx: 6, fill: "#182029", stroke: cd.c, "stroke-width": 1.2 }, g);
        TX(g, cd.x + 120, 323, cd.b, { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
        TX(g, cd.x + 120, 372, i === 0 ? "coarse -> fine" : (i === 1 ? "static -> dynamic" : "vision -> language"),
          { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      TX(g, 480, 122, "one frozen representation, three directions of adaptation",
        { "font-size": 15, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var ct = makeCounters(g, [
        { x: 160, c: C.teal, label: "adaptation axes" },
        { x: 480, c: C.blue, label: "frozen backbone" },
        { x: 800, c: C.orange, label: "benchmarks evaluated" }
      ]);
      ct.set(["3", "1", "44"]);
      return { update: function (t) {
        for (var k = 0; k < 3; k++) {
          dots[k].setAttribute("cy", lerp(252, 282, ease(frac(t * 0.4 + k * 0.33))));
        }
      } };
    });

  /* ---------- scene 2: FLD-900M funnel ---------- */
  step("Curating FLD-900M: 900M web image-text pairs survive the funnel",
    "~3B internet images filtered, deduped and sampled; 350M pairs share one caption",
    function (g) {
      var frac = function (x) { return x - Math.floor(x); };
      var rnd = mulberry32(900);
      for (var i = 0; i < 90; i++) {
        var x = 50 + rnd() * 170, y = 150 + rnd() * 180;
        S("rect", { x: x, y: y, width: 9, height: 9, rx: 2, fill: rnd() > 0.85 ? C.orange : C.dim, opacity: 0.7 }, g);
      }
      TX(g, 135, 362, "~3B web images + raw captions", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      S("rect", { x: 280, y: 200, width: 170, height: 90, rx: 10, fill: "#182029", stroke: C.teal, "stroke-width": 1.4 }, g);
      TX(g, 365, 238, "filter · dedup", { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 365, 260, "relevance + sampling", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var arrows = [];
      for (var a = 0; a < 3; a++) {
        S("line", { x1: 232, y1: 190 + a * 55, x2: 276, y2: 225 + a * 20, stroke: C.sub, "stroke-width": 1.4 }, g);
        arrows.push(S("circle", { cx: 236, cy: 192 + a * 55, r: 3.5, fill: C.teal }, g));
      }
      for (var r = 0; r < 5; r++) {
        var yy = 165 + r * 42;
        S("rect", { x: 520, y: yy, width: 34, height: 26, rx: 4, fill: "#182029", stroke: C.sub, "stroke-width": 1 }, g);
        S("rect", { x: 560, y: yy, width: 120, height: 26, rx: 4, fill: "#182029", stroke: C.line, "stroke-width": 1 }, g);
        TX(g, 570, yy + 17, ["a photo of a dog", "dog", "sunset over sea", "red bicycle", "cat on mat"][r],
          { "font-size": 11, fill: C.sub });
      }
      TX(g, 640, 396, "FLD-900M: image-text pairs (free-form texts, 1 word to full sentences)",
        { "font-size": 13, fill: C.ink, "text-anchor": "middle" });
      var ct = makeCounters(g, [
        { x: 180, c: C.teal, label: "pairs curated" },
        { x: 480, c: C.blue, label: "unique queries" },
        { x: 780, c: C.orange, label: "pairs sharing one text" }
      ]);
      ct.set(["900M", "9.7M", "350M"]);
      return { update: function (t) {
        for (var k = 0; k < 3; k++) {
          arrows[k].setAttribute("cx", lerp(236, 274, ease(frac(t * 0.45 + k * 0.3))));
          arrows[k].setAttribute("cy", lerp(192 + k * 55, 227 + k * 20, ease(frac(t * 0.45 + k * 0.3))));
        }
      } };
    });

  /* ---------- scene 3: UniCL two towers ---------- */
  step("UniCL: hash identical captions to shared labels, train two towers",
    "One loss = supervised image-to-label + contrastive image-to-text; 893M params total",
    function (g) {
      var img = S("rect", { x: 70, y: 190, width: 200, height: 150, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.4 }, g);
      TX(g, 170, 250, "CoSwin-H", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 170, 276, "image tower", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 170, 300, "637M params", { "font-size": 13, fill: C.teal, "text-anchor": "middle" });
      var txt = S("rect", { x: 690, y: 190, width: 200, height: 150, rx: 10, fill: "#141b23", stroke: C.blue, "stroke-width": 1.4 }, g);
      TX(g, 790, 250, "text tower", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 790, 276, "12-layer transformer", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 790, 300, "256M params", { "font-size": 13, fill: C.blue, "text-anchor": "middle" });
      S("rect", { x: 380, y: 120, width: 200, height: 88, rx: 8, fill: "#182029", stroke: C.orange, "stroke-width": 1.2 }, g);
      TX(g, 480, 143, "hash table", { "font-size": 13, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 392, 166, "\"a photo of a dog\" -> y=17", { "font-size": 11, fill: C.sub });
      TX(g, 392, 186, "\"dog\" -> y=17 (same label!)", { "font-size": 11, fill: C.sub });
      var link = S("line", { x1: 274, y1: 265, x2: 686, y2: 265, stroke: C.teal, "stroke-width": 2 }, g);
      S("circle", { cx: 440, cy: 265, r: 22, fill: "#182029", stroke: C.teal, "stroke-width": 1.4 }, g);
      S("circle", { cx: 520, cy: 265, r: 22, fill: "#182029", stroke: C.teal, "stroke-width": 1.4 }, g);
      TX(g, 440, 270, "x", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 520, 270, "t", { "font-size": 15, fill: C.ink, "text-anchor": "middle" });
      TX(g, 480, 320, "positives pulled together, negatives pushed apart",
        { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      TX(g, 480, 366, "triplets (x, t, y) feed one bi-directional loss: L = L(i2t) + L(t2i)",
        { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      TX(g, 480, 392, "images under one label are all positives - no more false negatives",
        { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var ct = makeCounters(g, [
        { x: 180, c: C.teal, label: "total params" },
        { x: 480, c: C.blue, label: "on 512 A100 GPUs" },
        { x: 780, c: C.orange, label: "contrastive batch size" }
      ]);
      ct.set(["893M", "10 days", "24,576"]);
      return { update: function (t) {
        link.setAttribute("opacity", 0.45 + 0.55 * Math.abs(Math.sin(Math.PI * t)));
        img.setAttribute("stroke-width", 1.2 + 0.6 * Math.abs(Math.sin(Math.PI * t)));
        txt.setAttribute("stroke-width", 1.2 + 0.6 * Math.abs(Math.sin(Math.PI * t)));
      } };
    });

  /* ---------- scene 4: adapter hub ---------- */
  step("Three adapters extend the frozen representation, one per axis",
    "Dynamic Head (space), 3D convs (time), METER (modality) - minimal new parameters",
    function (g) {
      var frac = function (x) { return x - Math.floor(x); };
      S("rect", { x: 60, y: 215, width: 200, height: 110, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.6 }, g);
      TX(g, 160, 258, "Florence", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      TX(g, 160, 282, "scene-level, frozen", { "font-size": 12, fill: C.sub, "text-anchor": "middle" });
      TX(g, 160, 302, "893M params", { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      var rows = [
        { y: 140, c: C.teal, a: "SPACE · Dynamic Head", b: "FLOD-9M box pretraining", r: "COCO 62.4 mAP" },
        { y: 240, c: C.orange, a: "TIME · 2D to 3D convs", b: "weights from CoSwin", r: "K-600 87.8 top-1" },
        { y: 340, c: C.blue, a: "MODALITY · METER", b: "ITM + MLM, 14M pairs", r: "VQA 80.36 test-std" }
      ];
      var movers = [];
      for (var i = 0; i < 3; i++) {
        var r = rows[i];
        S("line", { x1: 264, y1: 270, x2: 376, y2: r.y + 32, stroke: r.c, "stroke-width": 1.4 }, g);
        S("polygon", { points: "380," + (r.y + 33) + " 368," + (r.y + 26) + " 370," + (r.y + 40), fill: r.c }, g);
        S("rect", { x: 384, y: r.y, width: 270, height: 64, rx: 8, fill: "#182029", stroke: r.c, "stroke-width": 1.2 }, g);
        TX(g, 398, r.y + 26, r.a, { "font-size": 14, fill: C.ink, "font-weight": 700 });
        TX(g, 398, r.y + 48, r.b, { "font-size": 12, fill: C.sub });
        movers.push(S("circle", { cx: 660, cy: r.y + 32, r: 4, fill: r.c }, g));
        S("rect", { x: 700, y: r.y + 8, width: 200, height: 48, rx: 8, fill: "#141b23", stroke: C.line, "stroke-width": 1.2 }, g);
        TX(g, 800, r.y + 37, r.r, { "font-size": 14, fill: r.c, "text-anchor": "middle", "font-weight": 700 });
      }
      var ct = makeCounters(g, [
        { x: 180, c: C.teal, label: "axes adapted" },
        { x: 480, c: C.blue, label: "representation" },
        { x: 780, c: C.orange, label: "new params per adapter" }
      ]);
      ct.set(["3", "frozen", "minimal"]);
      return { update: function (t) {
        for (var k = 0; k < 3; k++) {
          movers[k].setAttribute("cx", lerp(660, 696, ease(frac(t * 0.5 + k * 0.2))));
        }
      } };
    });

  /* ---------- scene 5: wins and gaps ---------- */
  step("Wins across tasks - and the gaps the paper admits",
    "Zero-shot wins 9/12 datasets; linear probing still loses on 32x32 CIFAR",
    function (g) {
      var wins = [
        "Zero-shot ImageNet top-1: 83.74 (+5.6 over prior SOTA)",
        "Zero-shot wins 9 of 12 classification datasets (Table 1)",
        "CD-FSL avg: 74.8 vs 73.9 (2020 challenge winner)",
        "MSR-VTT text-to-video R@1: 37.6 vs CLIP 26.0 (Table 9)"
      ];
      var gaps = [
        "Linear probe loses CIFAR10/CIFAR100 (32x32 inputs)",
        "Fine-tune 90.05 vs CoAtNet-7 90.88 - a 3x larger model",
        "Zero-shot detection: 'a long way to real-world tasks'"
      ];
      var rows = [];
      TX(g, 250, 132, "Where Florence wins", { "font-size": 16, fill: C.teal, "font-weight": 800, "text-anchor": "middle" });
      S("rect", { x: 50, y: 148, width: 400, height: 250, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 1.2 }, g);
      TX(g, 700, 132, "Honest gaps", { "font-size": 16, fill: C.orange, "font-weight": 800, "text-anchor": "middle" });
      S("rect", { x: 510, y: 148, width: 400, height: 250, rx: 10, fill: "#141b23", stroke: C.orange, "stroke-width": 1.2 }, g);
      var i;
      for (i = 0; i < wins.length; i++) {
        rows.push(TX(g, 74, 196 + i * 52, wins[i], { "font-size": 13, fill: C.sub }));
        S("circle", { cx: 62, cy: 191 + i * 52, r: 4, fill: C.teal }, g);
      }
      for (i = 0; i < gaps.length; i++) {
        rows.push(TX(g, 534, 196 + i * 66, gaps[i], { "font-size": 13, fill: C.sub }));
        S("circle", { cx: 522, cy: 191 + i * 66, r: 4, fill: C.orange }, g);
      }
      var ct = makeCounters(g, [
        { x: 240, c: C.teal, label: "datasets won zero-shot" },
        { x: 700, c: C.blue, label: "benchmarks overall" }
      ]);
      ct.set(["9 / 12", "most of 44 at SOTA"]);
      return { update: function (t) {
        for (var k = 0; k < rows.length; k++) {
          rows[k].setAttribute("opacity", clamp(t * 2.5 - k * 0.22, 0, 1));
        }
      } };
    });

  /* ---------- scene 6: headline ---------- */
  step("Headline: state of the art on most of 44 benchmarks",
    "Tables 1, 6, 8, 10: ImageNet 83.74 ZS · COCO 62.4 · VQA 80.36 · Kinetics-600 87.8",
    function (g) {
      var bars = [
        { n: "ImageNet ZS top-1", v: 83.74 }, { n: "COCO mAP", v: 62.4 },
        { n: "VQA test-std", v: 80.36 }, { n: "K-600 top-1", v: 87.8 }
      ];
      var rects = [], vals = [];
      for (var i = 0; i < 4; i++) {
        var x = 110 + i * 130, h = bars[i].v / 100 * 195;
        rects.push(S("rect", { x: x, y: 380, width: 82, height: 0, fill: C.teal }, g));
        vals.push(TX(g, x + 41, 380, String(bars[i].v), { "font-size": 15, fill: C.ink, "text-anchor": "middle", opacity: 0 }));
        TX(g, x + 41, 402, bars[i].n, { "font-size": 11, fill: C.sub, "text-anchor": "middle" });
      }
      S("line", { x1: 80, y1: 380, x2: 620, y2: 380, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 80, 128, "Florence benchmark scores (higher better; each bar its own metric)",
        { "font-size": 15, fill: C.ink, "font-weight": 700 });
      var panel = [
        "Zero-shot ImageNet: 83.74 top-1 (+5.6)",
        "COCO test-dev: 62.4 vs DyHead 60.6",
        "VQA test-std: 80.36 vs SimVLM 80.34",
        "Kinetics-600: 87.8 (+1.5 over VideoSwin-L)",
        "637M params rival 3x-larger models"
      ];
      for (var k = 0; k < panel.length; k++) {
        TX(g, 645, 170 + k * 34, panel[k], { "font-size": 14, fill: k === 0 ? C.teal : C.sub });
      }
      var ct = makeCounters(g, [
        { x: 180, c: C.blue, label: "benchmarks evaluated" },
        { x: 460, c: C.teal, label: "state of the art on" },
        { x: 760, c: C.orange, label: "total params" }
      ]);
      ct.set(["44", "the majority", "893M"]);
      return { update: function (t) {
        for (var i = 0; i < 4; i++) {
          var gr = ease(clamp(t * 1.8 - i * 0.18, 0, 1));
          var h = bars[i].v / 100 * 195 * gr;
          rects[i].setAttribute("y", 380 - h);
          rects[i].setAttribute("height", h);
          vals[i].setAttribute("y", 368 - h);
          vals[i].setAttribute("opacity", gr);
        }
      } };
    });

  /* ============ mount ============ */
  var DUR = 2600, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
TX(svg, 40, 54, "Florence: A New Foundation Model for Computer Vision", { "font-size": 16, fill: C.ink });
    TX(svg, 40, 84, "Yuan et al. - arXiv 2021 - one web-pretrained vision model adapted to many tasks", { "font-size": 15, fill: C.sub });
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
