/* high-level-features-icml2012 — animated explainer for Le et al. 2012,
 * "Building High-level Features Using Large Scale Unsupervised Learning".
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/usm-arxiv2023.js and assets/anim/wavlm-jstsp2022.js.
 * Usage: <script src="assets/anim/high-level-features-icml2012.js"></script>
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
  function ease(t) { return t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t); }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- palette (same as the other paper animations) ---------- */
  var C = {
    bg: "#0e1217", ink: "#eef3f8", sub: "#9aa8b6", dim: "#66737f",
    line: "#27313d", teal: "#2dd4a7", red: "#f4587a", orange: "#f5a623",
    blue: "#5aa7f0", grey: "#3d4956", purple: "#c084fc"
  };

  /* ---------- shared pieces ---------- */
  function makeCounters(parent, defs) {
    var bigs = [], i;
    for (i = 0; i < defs.length; i++) {
      bigs.push(TX(parent, defs[i].x, 442, "", {
        "font-size": 38, "font-weight": 800, fill: defs[i].c, "text-anchor": "middle"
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

  /* ============ scene 1 — the data: 10M unlabeled frames ============ */
  step("Scene 1: the dataset — one frame per video, 10M of them, zero labels.",
    "One frame per video, 200×200, deduplicated — an OpenCV probe finds face-like patches in <3%",
    function (g) {
      var rnd = mulberry32(20120712);
      TX(g, 40, 125, "sample one 200×200 frame from each of 10M YouTube videos — no captions, no boxes, no filtering",
        { "font-size": 16, fill: C.sub });
      /* thumbnail grid: 8 x 3 */
      var thumbs = [], FACE = { 5: true, 17: true }, i, r, c, x, y;
      for (r = 0; r < 3; r++) {
        for (c = 0; c < 8; c++) {
          i = r * 8 + c;
          x = 92 + c * 98; y = 150 + r * 72;
          var rect = S("rect", { x: x, y: y, width: 84, height: 58, rx: 4, fill: C.grey, opacity: 0 }, g);
          /* faint texture so thumbnails read as images */
          var tex = S("path", {
            d: "M" + (x + 8) + " " + (y + 40) + " q 12 -18 24 0 q 12 -14 24 0 q 10 -10 20 0",
            fill: "none", stroke: C.dim, "stroke-width": 1.4, opacity: 0
          }, g);
          var face = null;
          if (FACE[i]) {
            face = S("g", { opacity: 0 }, g);
            S("circle", { cx: x + 42, cy: y + 26, r: 15, fill: "none", stroke: C.orange, "stroke-width": 2.2 }, face);
            S("circle", { cx: x + 36, cy: y + 22, r: 2.2, fill: C.orange }, face);
            S("circle", { cx: x + 48, cy: y + 22, r: 2.2, fill: C.orange }, face);
            S("path", { d: "M" + (x + 35) + " " + (y + 32) + " q 7 6 14 0", fill: "none", stroke: C.orange, "stroke-width": 2 }, face);
          }
          thumbs.push({ rect: rect, tex: tex, face: face, rnd: rnd() });
        }
      }
      var scan = S("line", { x1: 60, y1: 140, x2: 60, y2: 372, stroke: C.teal, "stroke-width": 2, opacity: 0 }, g);
      var ctr = makeCounters(g, [
        { x: 160, c: C.teal, label: "unlabeled frames (one per video)" },
        { x: 480, c: C.blue, label: "frame size" },
        { x: 800, c: C.orange, label: "face-like patches found" }
      ]);
      return {
        update: function (t) {
          var upto = ease(clamp(t * 2.2, 0, 1)) * thumbs.length;
          for (var i = 0; i < thumbs.length; i++) {
            var on = i < upto;
            thumbs[i].rect.setAttribute("opacity", on ? 1 : 0);
            thumbs[i].tex.setAttribute("opacity", on ? 0.8 : 0);
            if (thumbs[i].face) thumbs[i].face.setAttribute("opacity", on ? 1 : 0);
          }
          var sw = clamp((t - 0.5) * 2.5, 0, 1);
          scan.setAttribute("opacity", sw > 0 && sw < 1 ? 0.9 : 0);
          scan.setAttribute("x1", 60 + sw * 840);
          scan.setAttribute("x2", 60 + sw * 840);
          ctr.set([Math.round(10 * ease(clamp(t * 1.6, 0, 1))) + "M", "200×200",
            "<" + Math.max(1, Math.round(3 * ease(clamp(t * 1.6 - 0.4, 0, 1)))) + "%"]);
        }
      };
    });

  /* ============ scene 2 — one stage, three times ============ */
  step("Scene 2: every stage is filtering → L2 pooling → contrast normalization.",
    "Each stage: 18×18 local filtering → 5×5 L2 pooling → contrast norm (c = 0.01), three times",
    function (g) {
      TX(g, 40, 118, "nine layers = 3 stages × (local filtering 18×18 → L2 pooling 5×5 → local contrast normalization)",
        { "font-size": 16, fill: C.sub });
      TX(g, 40, 142, "locally connected — weights are NOT shared across positions (no convolution)",
        { "font-size": 15, fill: C.orange });
      var stageX = [90, 390, 690], boxW = 210;
      var parts = [
        { label: "local filtering", sub: "18×18 receptive field", col: C.teal },
        { label: "L2 pooling", sub: "5×5 overlapping · √Σ squares", col: C.blue },
        { label: "contrast norm", sub: "÷ neighborhood RMS, c = 0.01", col: C.purple }
      ];
      var boxes = [], i, s;
      for (s = 0; s < 3; s++) {
        TX(g, stageX[s] + boxW / 2, 160, "stage " + (s + 1), { "font-size": 15, fill: C.dim, "text-anchor": "middle" });
        for (i = 0; i < 3; i++) {
          var y = 175 + i * 78;
          var rect = S("rect", { x: stageX[s], y: y, width: boxW, height: 62, rx: 10, fill: "#141b23", stroke: parts[i].col, "stroke-width": 2, opacity: 0.25 }, g);
          TX(g, stageX[s] + boxW / 2, y + 26, parts[i].label, { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0.25 });
          TX(g, stageX[s] + boxW / 2, y + 48, parts[i].sub, { "font-size": 13, fill: C.sub, "text-anchor": "middle", opacity: 0.25 });
          boxes.push({ rect: rect, s: s, i: i });
          if (i < 2) S("path", { d: "M" + (stageX[s] + boxW / 2) + " " + (y + 62) + " l 0 12 m -4 -5 l 4 5 l 4 -5", fill: "none", stroke: C.dim, "stroke-width": 1.6 }, g);
        }
        if (s < 2) S("path", { d: "M" + (stageX[s] + boxW) + " 250 l 60 0 m -6 -5 l 6 5 l -6 5", fill: "none", stroke: C.dim, "stroke-width": 1.6 }, g);
      }
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "layers (3 stages × 3)" },
        { x: 480, c: C.orange, label: "trainable parameters" },
        { x: 780, c: C.blue, label: "pooling weights learned" }
      ]);
      return {
        update: function (t) {
          for (var i = 0; i < boxes.length; i++) {
            var b = boxes[i];
            var lit = t > 0.15 + (b.s * 3 + b.i) * 0.055;
            b.rect.setAttribute("opacity", lit ? 1 : 0.25);
          }
          var pv = ease(clamp(t * 1.2, 0, 1));
          ctr.set([String(Math.min(9, Math.floor(pv * 10))),
            pv >= 1 ? "1B" : (pv * 10).toFixed(1).replace(/\.0$/, "") + "B→",
            "0 (fixed H)"]);
        }
      };
    });

  /* ============ scene 3 — one objective for the whole network ============ */
  step("Scene 3: every layer trains as a sparse autoencoder — reconstruct, but stay quiet.",
    "Reconstruct the frame, but keep each pooling group quiet: λ = 0.1 sparsity forges specialists",
    function (g) {
      TX(g, 40, 128, "minimize over W₁, W₂:", { "font-size": 16, fill: C.sub });
      TX(g, 40, 160, "Σᵢ ‖ W₂ W₁ᵀ x⁽ⁱ⁾ − x⁽ⁱ⁾ ‖²   +   0.1 · Σⱼ √( ε + Hⱼ (W₁ᵀ x⁽ⁱ⁾)ⱼ² )",
        { "font-size": 21, fill: C.ink, "font-weight": 700 });
      TX(g, 40, 190, "reconstruction — keep the code informative", { "font-size": 15, fill: C.teal });
      TX(g, 470, 190, "sparsity — each pooling group fires for few inputs", { "font-size": 15, fill: C.orange });
      TX(g, 40, 232, "watch 20 pooling groups as training pushes them apart:", { "font-size": 15, fill: C.dim });
      var NG = 20, SPEC = 12, i, x;
      var cells = [];
      for (i = 0; i < NG; i++) {
        x = 66 + i * 42;
        cells.push(S("rect", { x: x, y: 250, width: 32, height: 32, rx: 6, fill: C.teal }, g));
      }
      var lab = TX(g, 66 + SPEC * 42 + 16, 312, "← the one that ends up watching faces", { "font-size": 15, fill: C.orange, "text-anchor": "middle", opacity: 0 });
      TX(g, 40, 356, "W₁ (encoder) and W₂ (decoder) are learned separately — untied, so replicas never sync weights mid-step.",
        { "font-size": 15, fill: C.sub });
      TX(g, 40, 382, "Pooling weights H are FIXED uniform; only the filters learn. λ = 0.1, ε keeps the root finite at zero.",
        { "font-size": 15, fill: C.sub });
      var ctr = makeCounters(g, [
        { x: 180, c: C.orange, label: "sparsity weight λ" },
        { x: 480, c: C.teal, label: "groups firing at start" },
        { x: 780, c: C.purple, label: "specialists at the end" }
      ]);
      return {
        update: function (t) {
          var sp = ease(clamp((t - 0.25) * 1.8, 0, 1)); /* 0..1 sparsity pressure */
          for (var i = 0; i < NG; i++) {
            var specialist = (i === SPEC);
            var lit = specialist ? 1 : 1 - sp;
            cells[i].setAttribute("fill", specialist ? C.orange : C.teal);
            cells[i].setAttribute("opacity", 0.15 + 0.85 * lit);
          }
          lab.setAttribute("opacity", sp > 0.7 ? 1 : 0);
          ctr.set(["0.1", String(NG), sp > 0.7 ? "1 (faces!)" : "…"]);
        }
      };
    });

  /* ============ scene 4 — DistBelief: a billion parameters, 1000 machines ============ */
  step("Scene 4: DistBelief splits the model across machines and trains asynchronously.",
    "5 model copies on 5 data portions, 1,000 machines in all, async SGD through 256 parameter-server partitions",
    function (g) {
      TX(g, 40, 125, "the model is split across machines (16 CPU cores each) holding slices of the neurons",
        { "font-size": 16, fill: C.sub });
      /* data bar split in 5 */
      var dx = 60, dw = 380, i;
      for (i = 0; i < 5; i++) {
        S("rect", { x: dx + i * (dw / 5), y: 145, width: dw / 5 - 4, height: 22, rx: 4, fill: C.blue, opacity: 0.5 + 0.1 * i }, g);
      }
      TX(g, 40, 190, "10M frames → 5 portions", { "font-size": 14, fill: C.dim });
      /* replicas */
      var reps = [];
      for (i = 0; i < 5; i++) {
        var rx = 60 + i * 172;
        reps.push(S("rect", { x: rx, y: 215, width: 156, height: 70, rx: 10, fill: "#141b23", stroke: C.teal, "stroke-width": 2 }, g));
        TX(g, rx + 78, 243, "replica " + (i + 1), { "font-size": 16, fill: C.ink, "text-anchor": "middle", "font-weight": 700 });
        TX(g, rx + 78, 266, "16 mach × 16 cores", { "font-size": 13, fill: C.sub, "text-anchor": "middle" });
      }
      /* parameter servers */
      var psY = 345, psN = 8, psW = 96;
      for (i = 0; i < psN; i++) {
        var px = 60 + i * 106;
        S("rect", { x: px, y: psY, width: psW, height: 42, rx: 8, fill: "#141b23", stroke: C.purple, "stroke-width": 2 }, g);
        TX(g, px + psW / 2, psY + 27, i === psN - 1 ? "… ×256" : "p-server", { "font-size": 13, fill: C.purple, "text-anchor": "middle" });
      }
      /* arrows replica <-> servers */
      var arrows = [];
      for (i = 0; i < 5; i++) {
        arrows.push(S("path", {
          d: "M" + (138 + i * 172) + " 289 L" + (138 + i * 172) + " 341",
          fill: "none", stroke: C.orange, "stroke-width": 1.6, "stroke-dasharray": "4 4", opacity: 0
        }, g));
      }
      TX(g, 560, 200, "async SGD · minibatch 100", { "font-size": 15, fill: C.orange });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "machines in the run" },
        { x: 480, c: C.blue, label: "CPU cores" },
        { x: 780, c: C.orange, label: "wall-clock training time" }
      ]);
      return {
        update: function (t) {
          var ap = clamp((t - 0.3) * 2, 0, 1);
          for (var i = 0; i < arrows.length; i++) {
            arrows[i].setAttribute("opacity", ap * (0.4 + 0.6 * Math.abs(Math.sin(t * 14 + i))));
          }
          ctr.set([String(Math.round(1000 * ease(clamp(t * 1.5, 0, 1)))),
            String(Math.round(16000 * ease(clamp(t * 1.5, 0, 1)))),
            ease(clamp(t * 1.5, 0, 1)) >= 1 ? "3 days" : "…"]);
        }
      };
    });

  /* ============ scene 5 — a neuron that only fires for faces ============ */
  step("Scene 5: no labels were ever shown — yet one neuron separates faces from everything else.",
    "Sweep 20 thresholds on 37k test images; the neuron that separates faces wins — 81.7%",
    function (g) {
      TX(g, 40, 125, "probe one neuron: activate above a threshold = “detected”", { "font-size": 16, fill: C.sub });
      /* activation axis */
      var ax0 = 70, ax1 = 440, ay = 300;
      S("line", { x1: ax0, y1: ay, x2: ax1, y2: ay, stroke: C.line, "stroke-width": 2 }, g);
      var rnd = mulberry32(1112), i;
      for (i = 0; i < 46; i++) { /* distractors: spread low */
        S("circle", { cx: ax0 + 10 + rnd() * 240, cy: ay - 14 - rnd() * 60, r: 3, fill: C.grey }, g);
      }
      for (i = 0; i < 30; i++) { /* faces: clustered high-right */
        S("circle", { cx: ax1 - 150 + rnd() * 140, cy: ay - 14 - rnd() * 80, r: 3.4, fill: C.orange }, g);
      }
      TX(g, ax0, 330, "distractors (23,974 ImageNet)", { "font-size": 14, fill: C.dim });
      TX(g, ax1, 330, "faces (13,026 LFW)", { "font-size": 14, fill: C.orange, "text-anchor": "end" });
      var thr = S("line", { x1: ax1, y1: ay - 110, x2: ax1, y2: ay + 10, stroke: C.teal, "stroke-width": 2.5 }, g);
      var accTx = TX(g, 255, 165, "64.8%", { "font-size": 34, "font-weight": 800, fill: C.teal, "text-anchor": "middle" });
      TX(g, 255, 190, "accuracy over 20 thresholds", { "font-size": 14, fill: C.dim, "text-anchor": "middle" });
      /* right: stimulus optimization */
      S("rect", { x: 500, y: 140, width: 400, height: 210, rx: 12, fill: "#141b23", stroke: C.line }, g);
      TX(g, 520, 170, "visualize by optimization (Eq. 2):", { "font-size": 15, fill: C.sub });
      TX(g, 520, 196, "x* = argmin f(x; W, H),  ‖x‖₂ = 1", { "font-size": 18, fill: C.ink, "font-weight": 700 });
      var noise = S("rect", { x: 530, y: 220, width: 110, height: 110, rx: 6, fill: C.grey }, g);
      for (i = 0; i < 40; i++) {
        S("rect", { x: 534 + rnd() * 100, y: 224 + rnd() * 100, width: 4, height: 4, fill: rnd() > 0.5 ? C.dim : C.bg }, g);
      }
      S("path", { d: "M 655 275 l 45 0 m -8 -6 l 8 6 l -8 6", fill: "none", stroke: C.teal, "stroke-width": 2 }, g);
      var glyph = S("g", { opacity: 0 }, g);
      S("circle", { cx: 775, cy: 275, r: 42, fill: "none", stroke: C.orange, "stroke-width": 3 }, glyph);
      S("circle", { cx: 760, cy: 262, r: 5, fill: C.orange }, glyph);
      S("circle", { cx: 790, cy: 262, r: 5, fill: C.orange }, glyph);
      S("path", { d: "M 757 292 q 18 16 36 0", fill: "none", stroke: C.orange, "stroke-width": 3 }, glyph);
      TX(g, 775, 338, "a face", { "font-size": 14, fill: C.orange, "text-anchor": "middle" });
      TX(g, 520, 385, "projected gradient ascent on the neuron's output", { "font-size": 14, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 180, c: C.teal, label: "best neuron, faces" },
        { x: 480, c: C.grey, label: "all-negative guess (freebie)" },
        { x: 780, c: C.blue, label: "best of 20 thresholds" }
      ]);
      return {
        update: function (t) {
          var sw = ease(clamp((t - 0.15) * 1.6, 0, 1)); /* threshold sweeps left */
          var tx = ax1 - sw * 250;
          thr.setAttribute("x1", tx); thr.setAttribute("x2", tx);
          var a = 64.8 + 16.9 * sw;
          accTx.textContent = a.toFixed(1) + "%";
          accTx.setAttribute("fill", sw > 0.9 ? C.orange : C.teal);
          glyph.setAttribute("opacity", ease(clamp((t - 0.55) * 2.2, 0, 1)));
          ctr.set([a.toFixed(1) + "%", "64.8%", "20"]);
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Scene 6: the headline — concept discovery wins, and ImageNet falls 70% relative.",
    "Faces 81.7% vs 64.8% guess · ImageNet-2011 15.8% vs 9.3% SOTA — a 70% relative win",
    function (g) {
      TX(g, 40, 122, "concept detection, accuracy %", { "font-size": 16, fill: C.sub, "font-weight": 700 });
      var L = [
        { v: 64.8, lab: "guess", c: C.grey }, { v: 67.0, lab: "rand wts", c: C.grey },
        { v: 74.0, lab: "linear", c: C.blue }, { v: 71.0, lab: "1st layer", c: C.blue },
        { v: 78.5, lab: "no LCN", c: C.purple }, { v: 81.7, lab: "OURS", c: C.teal }
      ];
      var base = 408, i, bars = [];
      for (i = 0; i < L.length; i++) {
        var x = 70 + i * 64, h = (L[i].v - 58) * 10;
        bars.push({
          rect: S("rect", { x: x, y: base, width: 46, height: 0, rx: 4, fill: L[i].c }, g),
          tx: TX(g, x + 23, base, String(L[i].v), { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 }),
          h: h
        });
        TX(g, x + 23, base + 20, L[i].lab, { "font-size": 11, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 60, y1: base, x2: 470, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      TX(g, 540, 122, "ImageNet-2011 top-1 %", { "font-size": 16, fill: C.sub, "font-weight": 700 });
      var R = [
        { v: 9.3, lab: "SOTA", c: C.grey }, { v: 13.6, lab: "no pre-train", c: C.blue },
        { v: 15.8, lab: "OURS + PT", c: C.teal }
      ];
      var rbs = [];
      for (i = 0; i < R.length; i++) {
        var rx = 580 + i * 112, rh = R[i].v * 12;
        rbs.push({
          rect: S("rect", { x: rx, y: base, width: 70, height: 0, rx: 4, fill: R[i].c }, g),
          tx: TX(g, rx + 35, base, String(R[i].v), { "font-size": 14, fill: C.ink, "text-anchor": "middle", "font-weight": 700, opacity: 0 }),
          h: rh
        });
        TX(g, rx + 35, base + 20, R[i].lab, { "font-size": 12, fill: C.dim, "text-anchor": "middle" });
      }
      S("line", { x1: 560, y1: base, x2: 920, y2: base, stroke: C.line, "stroke-width": 1.5 }, g);
      var card = S("g", { opacity: 0 }, g);
      S("rect", { x: 560, y: 140, width: 330, height: 44, rx: 10, fill: "#141b23", stroke: C.orange, "stroke-width": 2 }, card);
      TX(card, 725, 168, "70% relative improvement over SOTA", { "font-size": 16, fill: C.orange, "text-anchor": "middle", "font-weight": 700 });
      return {
        update: function (t) {
          for (var i = 0; i < bars.length; i++) {
            var gr = ease(clamp(t * 2 - i * 0.09, 0, 1));
            bars[i].rect.setAttribute("height", bars[i].h * gr);
            bars[i].rect.setAttribute("y", base - bars[i].h * gr);
            bars[i].tx.setAttribute("y", base - bars[i].h * gr - 8);
            bars[i].tx.setAttribute("opacity", gr > 0.95 ? 1 : 0);
          }
          for (var j = 0; j < rbs.length; j++) {
            var gr2 = ease(clamp(t * 2 - 0.3 - j * 0.12, 0, 1));
            rbs[j].rect.setAttribute("height", rbs[j].h * gr2);
            rbs[j].rect.setAttribute("y", base - rbs[j].h * gr2);
            rbs[j].tx.setAttribute("y", base - rbs[j].h * gr2 - 8);
            rbs[j].tx.setAttribute("opacity", gr2 > 0.95 ? 1 : 0);
          }
          card.setAttribute("opacity", ease(clamp((t - 0.6) * 2.5, 0, 1)));
        }
      };
    });

  /* ============ mount ============ */
  var DUR = 2800, HOLD = 500; /* ms per step, pause between steps */

  function mount(el) {
    if (el._pwaDestroy) el._pwaDestroy();
    el.innerHTML = "";

    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;" +
      "padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);

    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", style: "display:block;height:auto;" }, root);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Faces from unlabeled video — Google Brain, 2012", { "font-size": 32, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "10M unlabeled YouTube frames, one billion parameters — and neurons that detect faces. Zero labels.",
      { "font-size": 16, fill: C.sub });
    S("line", { x1: 40, y1: 496, x2: 920, y2: 496, stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 15, fill: C.dim });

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