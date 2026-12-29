/* R-CNN (CVPR 2014) — animated explainer.
 * Original animation for the PaperAward site. Vanilla JS + inline SVG, no libraries.
 * Usage: <script src="assets/anim/rcnn-cvpr2014.js"></script>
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

  /* ============ scene 1 — the four-stage pipeline ============ */
  step("R-CNN: image → ~2000 proposals → warp to 227×227 → CNN → 4096-d feature → per-class SVMs.",
    "Girshick, Donahue, Darrell & Malik, CVPR 2014 · proposals + features: 13 s/image on GPU, 53 s on CPU",
    function (g) {
      TX(g, 40, 128, "1 · Selective search", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      TX(g, 40, 152, "~2000 boxes / image (~2 s)", { "font-size": 13, fill: C.dim });
      S("rect", { x: 40, y: 166, width: 200, height: 150, rx: 6, fill: C.line, opacity: 0.5 }, g);
      var rnd = mulberry32(11), props = [], i;
      for (i = 0; i < 26; i++) {
        var pw = 16 + rnd() * 44, ph = 14 + rnd() * 38;
        props.push(S("rect", {
          x: 44 + rnd() * (192 - pw), y: 170 + rnd() * (142 - ph),
          width: pw, height: ph, rx: 2, fill: "none", stroke: C.orange, "stroke-width": 1.4, opacity: 0
        }, g));
      }
      TX(g, 40, 344, "recall ~98% on PASCAL (IoU 0.5) —", { "font-size": 13, fill: C.dim });
      TX(g, 40, 364, "proposals cap what any detector gets", { "font-size": 13, fill: C.dim });
      TX(g, 258, 236, "→", { "font-size": 30, fill: C.sub });

      TX(g, 300, 128, "2 · Warp + context", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      TX(g, 300, 152, "tight box, p=16 padding → 227×227", { "font-size": 13, fill: C.dim });
      var patches = [];
      for (i = 0; i < 6; i++) {
        patches.push(S("rect", {
          x: 300 + (i % 3) * 66, y: 170 + Math.floor(i / 3) * 66,
          width: 58, height: 58, rx: 4, fill: C.line, opacity: 0.35, stroke: C.teal, "stroke-width": 1.2
        }, g));
      }
      TX(g, 300, 322, "warp + context: +3–5 mAP", { "font-size": 13, fill: C.dim });
      TX(g, 512, 236, "→", { "font-size": 30, fill: C.sub });

      TX(g, 556, 128, "3 · CNN → fc7 features", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 556, y: 146, width: 364, height: 66, rx: 8, fill: C.line, opacity: 0.5 }, g);
      TX(g, 576, 172, "5 conv + 2 FC (Caffe, AlexNet-style)", { "font-size": 14, fill: C.ink });
      TX(g, 576, 194, "pre-trained ILSVRC2012 → fine-tuned", { "font-size": 13, fill: C.sub });
      var bar = S("rect", { x: 556, y: 234, width: 0, height: 20, rx: 4, fill: C.teal, opacity: 0.85 }, g);
      S("rect", { x: 556, y: 234, width: 364, height: 20, rx: 4, fill: "none", stroke: C.line }, g);
      var ftx = TX(g, 556, 278, "", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(g, 556, 316, "4 · per-class linear SVMs → greedy NMS", { "font-size": 14, fill: C.ink });
      TX(g, 556, 340, "same CNN run ~2000× per image — the", { "font-size": 13, fill: C.dim });
      TX(g, 556, 360, "waste Fast R-CNN later removed", { "font-size": 13, fill: C.dim });

      var ctr = makeCounters(g, [
        { x: 160, c: C.orange, label: "proposals per image" },
        { x: 480, c: C.teal, label: "fc7 feature dims" },
        { x: 800, c: C.blue, label: "GPU seconds per image" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          var shown = Math.floor(e * 1.8 * props.length);
          for (var i = 0; i < props.length; i++) props[i].setAttribute("opacity", i < shown ? 0.9 : 0);
          for (var j = 0; j < patches.length; j++) {
            patches[j].setAttribute("opacity", e > 0.25 + j * 0.06 ? 0.75 : 0.25);
          }
          var fw = 364 * ease(clamp(e * 1.7 - 0.35, 0, 1));
          bar.setAttribute("width", String(fw));
          ftx.textContent = fw > 300 ? "fc7: 4096-d feature vector" : (fw > 0 ? Math.round(4096 * fw / 364) + " / 4096 dims" : "");
          ctr.set([
            "~" + Math.round(2000 * ease(clamp(e * 2.2, 0, 1))),
            String(Math.round(4096 * ease(clamp(e * 1.7 - 0.35, 0, 1)))),
            e > 0.85 ? "13 s" : "…"
          ]);
        }
      };
    });

  /* ============ scene 2 — warp & context (Fig 7, Appendix A) ============ */
  step("Warping plus 16 px of context beats the square-crop alternatives by 3–5 mAP.",
    "Appendix A, Figure 7 · out-of-image pixels filled with the mean · top row p=0, bottom row p=16",
    function (g) {
      var cols = ["A", "B", "C", "D"];
      var names = ["actual scale", "sq + context", "sq, no ctx", "warp"];
      var cellW = 96, cellH = 74, x0 = 60, y0 = 168, dx = 132;
      TX(g, 40, 128, "A proposal and three ways to feed it to a 227×227 CNN", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      var cells = [];
      for (var c = 0; c < 4; c++) {
        TX(g, x0 + c * dx, 158, cols[c] + ": " + names[c], { "font-size": 14, fill: c === 3 ? C.teal : C.sub, "font-weight": c === 3 ? 700 : 400 });
        for (var r = 0; r < 2; r++) {
          var x = x0 + c * dx, y = y0 + r * (cellH + 26);
          var cell = S("g", {}, g);
          S("rect", { x: x, y: y, width: cellW, height: cellH, rx: 5, fill: C.line, opacity: 0.35 }, cell);
          if (c === 0) { /* A: object at its true small scale */
            S("rect", { x: x + 38, y: y + 30, width: 20, height: 14, rx: 2, fill: C.sub, opacity: 0.8 }, cell);
          } else if (c === 3) { /* D: warp — object fills cell */
            S("rect", { x: x + 14, y: y + 18, width: 68, height: 40, rx: 3, fill: C.sub, opacity: 0.8 }, cell);
          } else { /* B / C: crop to square */
            var side = 46;
            S("rect", { x: x + (cellW - side) / 2, y: y + (cellH - side) / 2, width: side, height: side, rx: 3, fill: "none", stroke: C.dim, "stroke-dasharray": "4 3" }, cell);
            S("rect", { x: x + (cellW - side) / 2 + 8, y: y + (cellH - side) / 2 + 12, width: 30, height: 20, rx: 2, fill: C.sub, opacity: 0.8 }, cell);
          }
          if (r === 1) { /* context padding ring */
            S("rect", { x: x + 4, y: y + 4, width: cellW - 8, height: cellH - 8, rx: 4, fill: "none", stroke: C.blue, "stroke-width": 1.3, "stroke-dasharray": "3 3" }, cell);
          }
          cells.push({ el: cell, c: c, r: r });
        }
      }
      var ring = S("rect", {
        x: x0 + 3 * dx - 6, y: y0 + (cellH + 26) - 6, width: cellW + 12, height: cellH + 12,
        rx: 8, fill: "none", stroke: C.teal, "stroke-width": 2.5, opacity: 0
      }, g);
      var winTx = TX(g, x0 + 3 * dx - 6, y0 + 2 * (cellH + 26) + 26, "✓ D + p=16 wins by 3–5 mAP", { "font-size": 14, fill: C.teal, "font-weight": 700, opacity: 0 });
      TX(g, 620, 158, "A: true scale — CNN wants fixed input", { "font-size": 13, fill: C.sub });
      TX(g, 620, 184, "B/C: cropping cuts surrounding context", { "font-size": 13, fill: C.sub });
      TX(g, 620, 210, "D: warp keeps the whole object", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(g, 620, 250, "Where the padded box leaves the", { "font-size": 13, fill: C.sub });
      TX(g, 620, 270, "image, the missing pixels are", { "font-size": 13, fill: C.sub });
      TX(g, 620, 290, "filled with the image mean", { "font-size": 13, fill: C.sub });
      TX(g, 620, 330, "Top rows: p=0 · bottom rows: p=16", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 160, c: C.blue, label: "fixed CNN input" },
        { x: 480, c: C.teal, label: "context padding" },
        { x: 800, c: C.orange, label: "mAP gained" }
      ]);
      return {
        update: function (t) {
          var e = ease(t);
          for (var i = 0; i < cells.length; i++) {
            var vis = e > 0.12 + cells[i].c * 0.2 + cells[i].r * 0.08;
            var dimRow = (e > 0.55 && cells[i].r === 0) ? 0.3 : 1;
            cells[i].el.setAttribute("opacity", vis ? dimRow : 0);
          }
          ring.setAttribute("opacity", String(ease(clamp(e * 1.5 - 0.55, 0, 1))));
          winTx.setAttribute("opacity", String(ease(clamp(e * 1.5 - 0.75, 0, 1))));
          ctr.set(["227×227", Math.round(16 * ease(clamp(e * 1.6 - 0.3, 0, 1))) + " px", e > 0.75 ? "+3–5" : "…"]);
        }
      };
    });

  /* ============ scene 3 — pre-train big, fine-tune small ============ */
  step("1.2M ILSVRC classification images teach the features; VOC 2007 trainval teaches the task — fine-tuning adds 8.0 mAP over the best frozen layer.",
    "VOC2007 test (Table 2): frozen fc7 44.7 → fine-tuned 54.2 · lr 0.001 (÷10) · batch 128 = 32 pos + 96 bg",
    function (g) {
      TX(g, 40, 128, "The transfer recipe", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 40, y: 146, width: 280, height: 58, rx: 8, fill: C.line, opacity: 0.5 }, g);
      TX(g, 58, 170, "ILSVRC2012: 1.2M images", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(g, 58, 190, "1000-class classification", { "font-size": 13, fill: C.sub });
      TX(g, 168, 226, "↓ pre-train (lr 0.01)", { "font-size": 13, fill: C.dim });
      S("rect", { x: 40, y: 238, width: 280, height: 52, rx: 8, fill: C.line, opacity: 0.65 }, g);
      TX(g, 58, 262, "CNN (Caffe, AlexNet-style)", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(g, 58, 280, "5 conv + 2 FC · pool5 9216-d · fc7 4096-d", { "font-size": 12, fill: C.dim });
      TX(g, 148, 312, "↓ fine-tune: (N+1)-way head", { "font-size": 13, fill: C.teal });
      S("rect", { x: 40, y: 324, width: 280, height: 52, rx: 8, fill: C.line, opacity: 0.5 }, g);
      TX(g, 58, 348, "VOC: ~10k boxes, 20 classes + bg", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      TX(g, 58, 366, "pos: GT + jittered, IoU ≥ 0.5 (~30× more)", { "font-size": 12, fill: C.dim });
      /* batch composition */
      TX(g, 360, 152, "One fine-tune batch (128 samples)", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      S("rect", { x: 360, y: 166, width: 67.5, height: 26, rx: 4, fill: C.teal, opacity: 0.9 }, g);
      S("rect", { x: 427.5, y: 166, width: 202.5, height: 26, rx: 4, fill: C.line, opacity: 0.8 }, g);
      TX(g, 366, 184, "32 pos", { "font-size": 13, fill: C.bg, "font-weight": 700 });
      TX(g, 440, 184, "96 background windows", { "font-size": 13, fill: C.sub });
      TX(g, 360, 218, "Positives are rare, so sampling is", { "font-size": 13, fill: C.dim });
      TX(g, 360, 236, "biased toward them. New head: (N+1)-way.", { "font-size": 13, fill: C.dim });
      /* bars: frozen vs fine-tuned */
      TX(g, 360, 280, "VOC2007 test mAP (Table 2)", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var groups = [
        { lab: "pool5", a: 44.2, b: 47.3 },
        { lab: "fc6", a: 46.2, b: 53.1 },
        { lab: "fc7", a: 44.7, b: 54.2 }
      ];
      var base = 386, sc = 1.9, bars = [];
      for (var i = 0; i < 3; i++) {
        var gx = 372 + i * 86;
        bars.push(S("rect", { x: gx, y: base, width: 26, height: 0, rx: 3, fill: C.dim, opacity: 0.7 }, g));
        bars.push(S("rect", { x: gx + 30, y: base, width: 26, height: 0, rx: 3, fill: C.teal, opacity: 0.9 }, g));
        TX(g, gx + 12, base + 16, groups[i].lab, { "font-size": 12, fill: C.dim });
      }
      TX(g, 360, 258, "■ frozen (no FT)   ■ fine-tuned", { "font-size": 12, fill: C.dim });
      var delta = TX(g, 636, 300, "+8.0 pts (fc7)", { "font-size": 15, fill: C.teal, "font-weight": 800, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 160, c: C.teal, label: "mAP gained by fine-tuning" },
        { x: 480, c: C.blue, label: "fine-tune learning rate" },
        { x: 800, c: C.orange, label: "samples per batch" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k = ease(clamp(e * 1.5 - 0.2, 0, 1));
          for (var i = 0; i < 3; i++) {
            bars[i * 2].setAttribute("height", String(groups[i].a * sc * k));
            bars[i * 2].setAttribute("y", String(base - groups[i].a * sc * k));
            bars[i * 2 + 1].setAttribute("height", String(groups[i].b * sc * k));
            bars[i * 2 + 1].setAttribute("y", String(base - groups[i].b * sc * k));
          }
          delta.setAttribute("opacity", String(ease(clamp(e * 1.6 - 0.8, 0, 1))));
          ctr.set([
            "+" + (8.0 * ease(clamp(e * 1.6 - 0.4, 0, 1))).toFixed(1),
            e > 0.5 ? "0.001" : "…",
            e > 0.65 ? "128" : "…"
          ]);
        }
      };
    });
  /* ============ scene 4 — SVM scoring + box regression ============ */
  step("Per-class SVMs on 4096-d features, then a ridge regressor polishes boxes: 54.2 → 58.5 mAP.",
    "SVM IoU overlap: 0.5 → −5 mAP, 0.0 → −4 · softmax head instead: 50.9 · BB: λ=1000, pairs IoU>0.6",
    function (g) {
      TX(g, 40, 128, "Score, dedupe, polish", { "font-size": 17, fill: C.ink, "font-weight": 700 });
      /* IoU training-zone strip */
      TX(g, 40, 158, "SVM training labels from IoU with GT:", { "font-size": 13, fill: C.sub });
      var strip = [
        { x: 40, w: 90, c: C.red, t: "neg" },
        { x: 132, w: 250, c: C.line, t: "ignored" },
        { x: 384, w: 36, c: C.teal, t: "pos" }
      ];
      for (var i = 0; i < 3; i++) {
        S("rect", { x: strip[i].x, y: 170, width: strip[i].w, height: 26, rx: 4, fill: strip[i].c, opacity: i === 1 ? 0.8 : 0.9 }, g);
        TX(g, strip[i].x + 8, 188, strip[i].t, { "font-size": 12, fill: i === 1 ? C.sub : C.bg, "font-weight": 700 });
      }
      TX(g, 40, 212, "IoU 0", { "font-size": 11, fill: C.dim });
      TX(g, 108, 212, "0.3", { "font-size": 11, fill: C.dim });
      TX(g, 366, 212, "1.0", { "font-size": 11, fill: C.dim });
      TX(g, 40, 246, "20 linear SVMs, one per class, on fc7 (4096-d):", { "font-size": 13, fill: C.sub });
      TX(g, 40, 266, "IoU 0.3 beats 0.5 (−5 mAP) and 0.0 (−4 mAP)", { "font-size": 13, fill: C.ink, "font-weight": 700 });
      TX(g, 40, 292, "Softmax head instead of SVMs: 50.9 mAP", { "font-size": 13, fill: C.sub });
      TX(g, 40, 318, "Greedy NMS removes duplicate boxes,", { "font-size": 13, fill: C.sub });
      TX(g, 40, 338, "then box regression fixes the geometry:", { "font-size": 13, fill: C.sub });
      /* regression panel */
      TX(g, 470, 158, "Bounding-box regression (pool5, 9216-d)", { "font-size": 14, fill: C.ink, "font-weight": 700 });
      var gtX = 640, gtY = 176, gtW = 120, gtH = 80;
      var pBox = S("rect", { x: 625, y: 171, width: 150, height: 70, rx: 4, fill: "none", stroke: C.orange, "stroke-width": 2 }, g);
      S("rect", { x: gtX, y: gtY, width: gtW, height: gtH, rx: 4, fill: "none", stroke: C.teal, "stroke-width": 2, "stroke-dasharray": "6 4" }, g);
      var lGT = TX(g, 640, 286, "G = (300, 200, 120, 80) — ground truth", { "font-size": 13, fill: C.teal, opacity: 0 });
      var lP = TX(g, 470, 312, "P = (290, 205, 150, 70) — proposal", { "font-size": 13, fill: C.orange, opacity: 0 });
      var lT = TX(g, 470, 344, "t_w=log(G_w/P_w)=−0.223 → ×0.80", { "font-size": 13, fill: C.ink, opacity: 0 });
      var lT2 = TX(g, 470, 366, "t_h=log(G_h/P_h)=+0.134 → ×1.14", { "font-size": 13, fill: C.ink, opacity: 0 });
      var lR = TX(g, 470, 394, "ridge λ=1000, 4 transforms/class", { "font-size": 12, fill: C.dim, opacity: 0 });
      var ctr = makeCounters(g, [
        { x: 160, c: C.teal, label: "VOC2007 mAP with BB" },
        { x: 480, c: C.orange, label: "mAP gained by BB" },
        { x: 800, c: C.blue, label: "ridge penalty λ" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k = ease(clamp(e * 1.35 - 0.25, 0, 1)), kb = k * 0.6;
          pBox.setAttribute("x", String(625 + 15 * kb));
          pBox.setAttribute("y", String(171 + 4 * kb));
          pBox.setAttribute("width", String(150 - 30 * kb));
          pBox.setAttribute("height", String(70 + 10 * kb));
          lGT.setAttribute("opacity", String(ease(clamp(e * 1.8 - 0.3, 0, 1))));
          lP.setAttribute("opacity", String(ease(clamp(e * 1.8 - 0.1, 0, 1))));
          lT.setAttribute("opacity", String(ease(clamp(e * 1.8 - 0.55, 0, 1))));
          lT2.setAttribute("opacity", String(ease(clamp(e * 1.8 - 0.7, 0, 1))));
          lR.setAttribute("opacity", String(ease(clamp(e * 1.8 - 0.85, 0, 1))));
          ctr.set([
            (54.2 + 4.3 * k).toFixed(1),
            "+" + (4.3 * k).toFixed(1),
            e > 0.6 ? "1000" : "…"
          ]);
        }
      };
    });

  /* ============ scene 5 — headline results ============ */
  step("Result: 53.7% mAP on VOC2010 — 13.3 points past the previous best — and 31.4% on 200-class ILSVRC2013.",
    "Tables 1 & 4 · O-Net (VGG-16) reaches 66.0% on VOC2007 with BB · CVPR 2024 Longuet-Higgins Prize",
    function (g) {
      TX(g, 40, 128, "PASCAL VOC 2010 test mAP (Table 1)", { "font-size": 16, fill: C.ink, "font-weight": 700 });
      var rows = [
        { lab: "DPM v5", v: 33.4, c: C.dim },
        { lab: "UVA", v: 35.1, c: C.dim },
        { lab: "Regionlets", v: 39.7, c: C.dim },
        { lab: "SegDPM", v: 40.4, c: C.dim },
        { lab: "R-CNN", v: 50.2, c: C.blue },
        { lab: "R-CNN + BB", v: 53.7, c: C.teal }
      ];
      var x0 = 190, sc = 7.2, y0 = 150, dh = 34, bars = [], vls = [];
      for (var i = 0; i < rows.length; i++) {
        TX(g, 40, y0 + i * dh + 17, rows[i].lab, { "font-size": 14, fill: C.sub });
        bars.push(S("rect", { x: x0, y: y0 + i * dh, width: 0, height: 22, rx: 4, fill: rows[i].c, opacity: 0.9 }, g));
        vls.push(TX(g, x0, y0 + i * dh + 16, "", { "font-size": 14, fill: C.ink, "font-weight": 700 }));
      }
      S("rect", { x: 640, y: 128, width: 1, height: 240, fill: C.line }, g);
      TX(g, 668, 152, "ILSVRC2013 detection,", { "font-size": 14, fill: C.sub });
      TX(g, 668, 172, "200 classes (Table 4)", { "font-size": 14, fill: C.sub });
      var rRows = [
        { lab: "OverFeat", v: 24.3, c: C.dim },
        { lab: "R-CNN", v: 31.4, c: C.teal }
      ];
      var rBars = [], rVls = [];
      for (var j = 0; j < 2; j++) {
        TX(g, 668, 224 + j * 44, rRows[j].lab, { "font-size": 13, fill: C.sub });
        rBars.push(S("rect", { x: 668, y: 232 + j * 44, width: 0, height: 20, rx: 4, fill: rRows[j].c, opacity: 0.9 }, g));
        rVls.push(TX(g, 668, 247 + j * 44, "", { "font-size": 13, fill: C.ink, "font-weight": 700 }));
      }
      var gain = TX(g, 668, 330, "+7.1 mAP over OverFeat", { "font-size": 14, fill: C.teal, "font-weight": 700, opacity: 0 });
      TX(g, 668, 362, "O-Net (VGG-16):", { "font-size": 13, fill: C.dim });
      TX(g, 668, 380, "66.0% VOC2007 + BB", { "font-size": 13, fill: C.dim });
      var ctr = makeCounters(g, [
        { x: 160, c: C.teal, label: "VOC2010 mAP" },
        { x: 480, c: C.blue, label: "ILSVRC2013 mAP" },
        { x: 800, c: C.orange, label: "gain over UVA (2012)" }
      ]);
      return {
        update: function (t) {
          var e = ease(t), k = ease(clamp(e * 1.6 - 0.15, 0, 1));
          for (var i = 0; i < rows.length; i++) {
            var kk = ease(clamp(k * 1.6 - i * 0.1, 0, 1));
            bars[i].setAttribute("width", String(rows[i].v * sc * kk));
            vls[i].setAttribute("x", String(x0 + rows[i].v * sc * kk + 8));
            vls[i].textContent = kk > 0.05 ? (rows[i].v * kk).toFixed(1) : "";
          }
          for (var j = 0; j < 2; j++) {
            var kr = ease(clamp(e * 1.7 - 0.5 - j * 0.15, 0, 1));
            rBars[j].setAttribute("width", String(rRows[j].v * 6.4 * kr));
            rVls[j].setAttribute("x", String(668 + rRows[j].v * 6.4 * kr + 8));
            rVls[j].textContent = kr > 0.05 ? (rRows[j].v * kr).toFixed(1) : "";
          }
          gain.setAttribute("opacity", String(ease(clamp(e * 1.8 - 0.9, 0, 1))));
          ctr.set([
            (53.7 * k).toFixed(1) + "%",
            (31.4 * ease(clamp(e * 1.7 - 0.4, 0, 1))).toFixed(1) + "%",
            "+" + (18.6 * k).toFixed(1)
          ]);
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
    TX(svg, 40, 54, "R-CNN: deep features detect objects", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "Rich Feature Hierarchies for Accurate Object Detection — Girshick et al., CVPR 2014 · Longuet-Higgins Prize",
      { "font-size": 16, fill: C.sub });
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