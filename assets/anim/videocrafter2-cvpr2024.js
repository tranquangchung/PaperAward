/* vggt-cvpr2025 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/vggt-cvpr2025.js"></script>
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
  function fmt(n) { return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
  /* deterministic PRNG so every visitor sees the same clip */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function legend(parent, items, y) {
    var x = 40, i, it;
    for (i = 0; i < items.length; i++) {
      it = items[i];
      S("rect", { x: x, y: y - 11, width: 13, height: 13, rx: 3, fill: it.c }, parent);
      var t = TX(parent, x + 19, y, it.label, { "font-size": 15 });
      x += 19 + it.label.length * 7.6 + 26;
    }
  }
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 40, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
      }));
      TX(parent, defs[i].x, 468, defs[i].label, { "font-size": 15, "text-anchor": "middle", fill: C.dim });
    }
    return {
      set: function (vals) { for (var i = 0; i < bigs.length; i++) bigs[i].textContent = vals[i]; },
      hide: function (v) { for (var i = 0; i < bigs.length; i++) bigs[i].setAttribute("opacity", v); }
    };
  }

  var STEPS = [];
  function step(caption, footer, build) { STEPS.push({ caption: caption, footer: footer, build: build }); }
  /* ---------- local scene helpers: card / line / arrow / barF ---------- */
  function card(parent, x, y, w, h, title, accent) {
    var grp = S("g", {}, parent);
    S("rect", { x: x, y: y, width: w, height: h, rx: 12, fill: "rgba(255,255,255,0.03)", stroke: C.line, "stroke-width": 1.5 }, grp);
    if (title) TX(grp, x + 20, y + 32, title, { "font-size": 16, "font-weight": 800, fill: accent || C.ink, "letter-spacing": "0.5" });
    return grp;
  }
  function line(parent, x, y, str, attrs) {
    return TX(parent, x, y, str, attrs || { "font-size": 15 });
  }
  function arrow(parent, x1, y1, x2, y2, color) {
    var grp = S("g", {}, parent);
    S("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: color || C.dim, "stroke-width": 2 }, grp);
    var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / L, uy = dy / L, px = -uy, py = ux;
    var ax = x2 - ux * 10, ay = y2 - uy * 10;
    S("polygon", {
      points: x2 + "," + y2 + " " + (ax + px * 5) + "," + (ay + py * 5) + " " + (ax - px * 5) + "," + (ay - py * 5),
      fill: color || C.dim
    }, grp);
    return grp;
  }
  function barF(parent, x, y, w, label, value, max, color, unit) {
    var grp = S("g", {}, parent);
    if (label) TX(grp, x, y - 8, label, { "font-size": 14 });
    S("rect", { x: x, y: y, width: w, height: 20, rx: 6, fill: "rgba(255,255,255,0.05)", stroke: C.line }, grp);
    var fill = S("rect", { x: x, y: y, width: 0, height: 20, rx: 6, fill: color }, grp);
    var vt = TX(grp, x + w + 12, y + 15, "", { "font-size": 15, "font-weight": 700, fill: color });
    function __set(t) {
      var v = value * clamp(t, 0, 1);
      fill.setAttribute("width", Math.max(0, w * v / max));
      if (unit === "%") vt.textContent = Math.round(v) + "%";
      else if (unit === "") vt.textContent = "";
      else if (unit) vt.textContent = v.toFixed(1) + unit;
      else vt.textContent = v.toFixed(2);
    }
    return { g: grp, __set: __set, tx: vt };
  }
  function mkbar(parent, x, y, w, value, color, max) {
    var m = max || 100;
    S("rect", { x: x, y: y, width: w, height: 11, rx: 4, fill: "rgba(255,255,255,0.05)", stroke: C.line, "stroke-width": 0.75 }, parent);
    var fill = S("rect", { x: x, y: y, width: 0, height: 11, rx: 4, fill: color }, parent);
    var vt = TX(parent, x + w + 10, y + 10, "", { "font-size": 13, "font-weight": 700, fill: color });
    return {
      __set: function (t) {
        var v = value * clamp(t, 0, 1);
        fill.setAttribute("width", Math.max(0, w * v / m));
        vt.textContent = v.toFixed(2);
      }
    };
  }  /* ============ scene 1 — the data dilemma ============ */
  step("Text-to-video models need both motion AND image quality — but cheap web video has one, and expensive video has the other.",
    "WebVid-10M: blurry, watermarked, weak captions — while sharp, prompt-faithful video is rare and costly",
    function (g) {
      var left = card(g, 60, 120, 400, 250, "LOW-QUALITY WEB VIDEO", C.orange);
      var b1 = line(left, 80, 180, "✓ plentiful and cheap");
      var b2 = line(left, 80, 212, "✗ blurry, low resolution (512×320)");
      var b3 = line(left, 80, 244, "✗ watermarks and text overlays");
      var b4 = line(left, 80, 276, "✗ captions barely describe motion");
      var right = card(g, 500, 120, 400, 250, "HIGH-QUALITY VIDEO", C.teal);
      var c1 = line(right, 520, 180, "✓ sharp, faithful to the prompt");
      var c2 = line(right, 520, 212, "✗ rare — almost none on the open web");
      var c3 = line(right, 520, 244, "✗ expensive to shoot or render");
      var c4 = line(right, 520, 276, "✗ no large dataset exists");
      var mid = TX(g, 480, 250, "OR", { "font-size": 22, "font-weight": 800, fill: C.dim, "text-anchor": "middle" });
      var bottom = card(g, 150, 400, 660, 62, "", C.purple);
      var idea = TX(bottom, 480, 432, "Separate the two jobs: learn motion from the cheap data,", { "font-size": 17, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
      var idea2 = TX(bottom, 480, 454, "and sharpness from high-quality IMAGES instead.", { "font-size": 17, fill: C.purple, "text-anchor": "middle", "font-weight": 700 });
      var all = [b1, b2, b3, b4, c1, c2, c3, c4, idea, idea2];
      return {
        update: function (t) {
          var i;
          for (i = 0; i < 4; i++) all[i].setAttribute("opacity", clamp(t * 4 - i * 0.5, 0, 1));
          for (i = 0; i < 4; i++) all[4 + i].setAttribute("opacity", clamp(t * 4 - 1 - i * 0.5, 0, 1));
          idea.setAttribute("opacity", clamp(t * 2 - 0.8, 0, 1));
          idea2.setAttribute("opacity", clamp(t * 2 - 1.2, 0, 1));
          mid.setAttribute("opacity", t);
        }
      };
    });

  /* ============ scene 2 — coupling: the key observation ============ */
  step("A fully trained model couples spatial and temporal modules — perturbing one barely moves the other. A partially trained model falls apart.",
    "Finetune only spatial modules → users prefer the fully trained model's motion 87% of the time (Table 4)",
    function (g) {
      card(g, 60, 115, 400, 170, "FULLY TRAINED  M_F(θT, θS)", C.teal);
      TX(g, 80, 175, "temporal + spatial trained together", { "font-size": 15, fill: C.sub });
      TX(g, 80, 202, "on WebVid-10M + LAION-COCO", { "font-size": 15, fill: C.sub });
      S("rect", { x: 80, y: 224, width: 360, height: 34, rx: 8, fill: "rgba(45,212,167,0.15)", stroke: C.teal }, g);
      var okTx = TX(g, 260, 246, "motion survives image-only perturbation", { "font-size": 14, fill: C.teal, "text-anchor": "middle", "font-weight": 700 });
      card(g, 500, 115, 400, 170, "PARTIALLY TRAINED  M_P(θT, θS⁰)", C.red);
      TX(g, 520, 175, "temporal trained, spatial still SD's", { "font-size": 15, fill: C.sub });
      TX(g, 520, 202, "— modules never learned each other", { "font-size": 15, fill: C.sub });
      S("rect", { x: 520, y: 224, width: 360, height: 34, rx: 8, fill: "rgba(244,88,122,0.15)", stroke: C.red }, g);
      var badTx = TX(g, 700, 246, "motion degenerates after perturbation", { "font-size": 14, fill: C.red, "text-anchor": "middle", "font-weight": 700 });
      arrow(g, 460, 200, 500, 200, C.dim);
      var pert = card(g, 160, 310, 640, 56, "", C.blue);
      var pTx = TX(pert, 480, 344, "PERTURBATION:  finetune ONLY the spatial modules (LoRA)", { "font-size": 16, fill: C.blue, "text-anchor": "middle", "font-weight": 700 });
      var poll = barF(g, 120, 412, 620, "User preference for fully-trained model's motion  (F-Spa-LORA vs P-Spa-LORA)", 87, 100, C.teal, "");
      var polTx = TX(g, 770, 415, "", { "font-size": 22, "font-weight": 800, fill: C.teal });
      TX(g, 120, 452, "Table 4 user study: 87%  ·  F-Temp-LORA vs P-Temp-LORA: 73%  ·  F-Spa-DIR vs F-Spa&Temp-DIR: 67%", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          okTx.setAttribute("opacity", clamp(t * 3 - 0.5, 0, 1));
          badTx.setAttribute("opacity", clamp(t * 3 - 0.8, 0, 1));
          pTx.setAttribute("opacity", clamp(t * 2.5 - 0.6, 0, 1));
          poll.__set(clamp(t * 1.6 - 0.5, 0, 1));
          polTx.textContent = Math.round(87 * clamp(t * 1.6 - 0.5, 0, 1)) + "%";
        }
      };
    });

  /* ============ scene 3 — module selection ============ */
  step("Four candidate modules to finetune on JDB images. Finetuning the fully trained model's SPATIAL modules wins: best fine-tuned picture quality, and better motion.",
    "F-Spa-DIR: best picture quality among finetuned models, and its motion is better (Table 3, Fig. 4)",
    function (g) {
      legend(g, [{ label: "aesthetic", c: C.teal }, { label: "technical", c: C.blue }], 130);
      var rows = [
        ["F-Spa-LORA", 77.97, 59.60, false],
        ["F-Spa-DIR", 82.57, 70.35, true],
        ["F-Temp-DIR", 82.77, 65.34, false],
        ["F-Spa&Temp-DIR", 83.59, 67.75, false]
      ];
      var bars = [], labels = [];
      for (var i = 0; i < rows.length; i++) {
        var y0 = 162 + i * 70;
        var chosen = rows[i][3];
        labels.push(TX(g, 60, y0 + 24, rows[i][0] + (chosen ? "   ← chosen" : ""), { "font-size": 15, fill: chosen ? C.teal : C.sub, "font-weight": chosen ? 800 : 400 }));
        bars.push(barF(g, 340, y0, 400, null, rows[i][1], 100, chosen ? C.teal : C.grey));
        bars.push(barF(g, 340, y0 + 20, 400, null, rows[i][2], 100, chosen ? C.blue : C.grey));
      }
      var note = TX(g, 60, 462, "F-Spa&Temp-DIR's foreground and background flash (Fig. 4) — spatial-only finetuning keeps the motion.", { "font-size": 14, fill: C.orange });
      return {
        update: function (t) {
          var j;
          for (j = 0; j < labels.length; j++) labels[j].setAttribute("opacity", clamp(t * 4 - j * 0.6, 0, 1));
          for (j = 0; j < bars.length; j++) bars[j].__set(clamp(t * 2.2 - j * 0.12, 0, 1));
          note.setAttribute("opacity", clamp(t * 2 - 1, 0, 1));
        }
      };
    });  /* ============ scene 4 — two-stage recipe ============ */
  step("Stage 1 learns motion from cheap video + images. Stage 2 learns sharpness from Midjourney images alone — the temporal module is left untouched.",
    "Stage 1: WebVid-10M + LAION-COCO 600M · 32×A100 · 270K iters. Stage 2: JDB images · spatial modules only",
    function (g) {
      var s1 = card(g, 50, 115, 400, 290, "STAGE 1 — learn motion", C.orange);
      var r1 = [
        TX(s1, 70, 178, "WebVid-10M (low-quality video)", { "font-size": 15, fill: C.sub }),
        TX(s1, 70, 206, "+ LAION-COCO 600M (image+video)", { "font-size": 15, fill: C.sub }),
        TX(s1, 70, 234, "512×320 · SD 2.1 spatial init", { "font-size": 15, fill: C.sub }),
        TX(s1, 70, 262, "32× A100 · 270K iters · batch 128", { "font-size": 15, fill: C.sub })
      ];
      S("rect", { x: 70, y: 292, width: 360, height: 40, rx: 8, fill: "rgba(245,166,35,0.12)", stroke: C.orange }, s1);
      var out1 = TX(s1, 250, 317, "M_F(θT, θS) — fully trained", { "font-size": 15, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      arrow(g, 452, 260, 508, 260, C.purple);
      var s2 = card(g, 510, 115, 400, 290, "STAGE 2 — learn sharpness", C.teal);
      var r2 = [
        TX(s2, 530, 178, "JDB — ~4M Midjourney images", { "font-size": 15, fill: C.sub }),
        TX(s2, 530, 206, "no video at all", { "font-size": 15, fill: C.teal, "font-weight": 700 }),
        TX(s2, 530, 234, "finetune spatial modules ONLY", { "font-size": 15, fill: C.sub }),
        TX(s2, 530, 262, "temporal frozen → motion kept", { "font-size": 15, fill: C.sub })
      ];
      S("rect", { x: 530, y: 292, width: 360, height: 40, rx: 8, fill: "rgba(45,212,167,0.15)", stroke: C.teal }, s2);
      var out2 = TX(s2, 710, 317, "VideoCrafter2", { "font-size": 16, fill: C.teal, "text-anchor": "middle", "font-weight": 800 });
      var ban = card(g, 150, 430, 660, 48, "", C.purple);
      var banTx = TX(ban, 480, 460, "Disentangle appearance from motion at the DATA level.", { "font-size": 16, fill: C.purple, "text-anchor": "middle", "font-weight": 700 });
      return {
        update: function (t) {
          var i;
          for (i = 0; i < 4; i++) r1[i].setAttribute("opacity", clamp(t * 5 - i * 0.6, 0, 1));
          out1.setAttribute("opacity", clamp(t * 5 - 2, 0, 1));
          for (i = 0; i < 4; i++) r2[i].setAttribute("opacity", clamp(t * 5 - 2.4 - i * 0.4, 0, 1));
          out2.setAttribute("opacity", clamp(t * 5 - 4, 0, 1));
          banTx.setAttribute("opacity", clamp(t * 3 - 1.4, 0, 1));
        }
      };
    });

  /* ============ scene 5 — EvalCrafter benchmark ============ */
  step("On EvalCrafter, VideoCrafter2 posts the best visual quality of any open model — and stays competitive on text-video alignment.",
    "EvalCrafter (Table 1): best visual quality among open models · * commercial — Gen-2 still leads overall",
    function (g) {
      legend(g, [{ label: "visual quality", c: C.teal }, { label: "text-video alignment", c: C.blue }], 128);
      var models = [
        ["PikaLab*", 63.52, 54.11, false],
        ["Gen2*", 67.35, 52.30, false],
        ["VideoCrafter1", 61.64, 66.76, false],
        ["Show-1", 52.19, 62.07, false],
        ["AnimeDiff", 58.89, 74.79, false],
        ["Ours (VideoCrafter2)", 63.28, 64.67, true]
      ];
      var bars = [];
      for (var i = 0; i < models.length; i++) {
        var y0 = 148 + i * 54;
        var ours = models[i][3];
        TX(g, 50, y0 + 16, models[i][0], { "font-size": 14, fill: ours ? C.teal : C.sub, "font-weight": ours ? 800 : 400 });
        bars.push(mkbar(g, 320, y0, 380, models[i][1], ours ? C.teal : C.grey));
        bars.push(mkbar(g, 320, y0 + 16, 380, models[i][2], ours ? C.blue : C.grey));
      }
      var note = TX(g, 50, 474, "63.28 visual quality: highest of the open models · * = commercial (Table 1)", { "font-size": 13, fill: C.dim });
      return {
        update: function (t) {
          for (var j = 0; j < bars.length; j++) bars[j].__set(clamp(t * 2 - j * 0.05, 0, 1));
          note.setAttribute("opacity", clamp(t * 2 - 1, 0, 1));
        }
      };
    });

  /* ============ scene 6 — what the images must be + headline ============ */
  step("Swap JDB's Midjourney images for LAION-aesthetics V2 web images and both DOVER scores collapse — the image data decides the sharpness.",
    "F-Spa-DIR-LAION 67.83 / 54.26  vs  F-Spa-DIR 82.57 / 70.35 (Table 3)",
    function (g) {
      TX(g, 60, 138, "Which images teach sharpness?   (DOVER aesthetic / technical, Table 3)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var jdb = card(g, 60, 160, 400, 195, "JDB — Midjourney images", C.teal);
      TX(jdb, 80, 208, "aesthetic", { "font-size": 14, fill: C.sub });
      var b1 = mkbar(jdb, 80, 216, 260, 82.57, C.teal);
      TX(jdb, 80, 264, "technical", { "font-size": 14, fill: C.sub });
      var b2 = mkbar(jdb, 80, 272, 260, 70.35, C.teal);
      var n1 = TX(jdb, 80, 326, "much better concept composition (Fig. 5)", { "font-size": 13, fill: C.teal, "font-weight": 700 });
      var lai = card(g, 500, 160, 400, 195, "LAION-aesthetics V2 — web images", C.sub);
      TX(lai, 520, 208, "aesthetic", { "font-size": 14, fill: C.sub });
      var b3 = mkbar(lai, 520, 216, 260, 67.83, C.red);
      TX(lai, 520, 264, "technical", { "font-size": 14, fill: C.sub });
      var b4 = mkbar(lai, 520, 272, 260, 54.26, C.red);
      var n2 = TX(lai, 520, 326, "web-collected images — weaker composition", { "font-size": 13, fill: C.red, "font-weight": 700 });
      var ban = card(g, 110, 390, 740, 70, "", C.purple);
      var h1 = TX(ban, 480, 418, "Sharp, prompt-faithful video —", { "font-size": 18, fill: C.ink, "text-anchor": "middle", "font-weight": 800 });
      var h2 = TX(ban, 480, 444, "trained with zero high-quality video.", { "font-size": 18, fill: C.purple, "text-anchor": "middle", "font-weight": 800 });
      return {
        update: function (t) {
          b1.__set(clamp(t * 2.4 - 0.3, 0, 1));
          b2.__set(clamp(t * 2.4 - 0.5, 0, 1));
          b3.__set(clamp(t * 2.4 - 0.7, 0, 1));
          b4.__set(clamp(t * 2.4 - 0.9, 0, 1));
          n1.setAttribute("opacity", clamp(t * 2 - 0.6, 0, 1));
          n2.setAttribute("opacity", clamp(t * 2 - 0.8, 0, 1));
          h1.setAttribute("opacity", clamp(t * 2 - 1.1, 0, 1));
          h2.setAttribute("opacity", clamp(t * 2 - 1.3, 0, 1));
        }
      };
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
    TX(svg, 40, 54, "VideoCrafter2: no high-quality video needed", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Blurry web video teaches motion; Midjourney images alone teach sharpness", { "font-size": 17, fill: C.sub });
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