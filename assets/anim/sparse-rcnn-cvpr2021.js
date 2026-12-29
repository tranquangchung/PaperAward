/* sparse-rcnn-cvpr2021 — animated foundations explainer.
 * PaperAward site. Vanilla JS + inline SVG, no libraries. Same engine/style as
 * assets/anim/wav2vec2-neurips2020.js.
 * Usage: <script src="assets/anim/sparse-rcnn-cvpr2021.js"></script>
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

  /* ============ scene 1 — dense prior vs learned sparse proposals ============ */
  step("Step 1 — dense detectors scan ~100k anchors; Sparse R-CNN learns 100 boxes.",
    "no anchors, no RPN, no NMS — the candidates themselves are trained parameters",
    function (g) {
      var i, r, c, a = [], rnd = mulberry32(7);
      TX(g, 60, 124, "dense prior (RetinaNet, Faster R-CNN)", { "font-size": 15, fill: C.red });
      S("rect", { x: 60, y: 140, width: 330, height: 200, rx: 8, fill: "rgba(90,167,240,0.06)", stroke: C.grey, "stroke-width": 1.5 }, g);
      for (r = 0; r < 5; r++) for (c = 0; c < 9; c++) {
        a.push(S("rect", { x: 66 + c * 36, y: 146 + r * 38, width: 30, height: 32, rx: 3, fill: "none", stroke: C.grey, "stroke-width": 1, opacity: 0 }, g));
      }
      a.push(TX(g, 60, 368, "H·W·k ≈ 100,000+ boxes per image", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(S("path", { d: "M430 240 L490 240", stroke: C.line, "stroke-width": 2 }, g));
      a.push(S("path", { d: "M490 234 L502 240 L490 246 z", fill: C.grey }, g));
      TX(g, 540, 124, "Sparse R-CNN: learned proposals", { "font-size": 15, fill: C.teal });
      S("rect", { x: 540, y: 140, width: 330, height: 200, rx: 8, fill: "rgba(45,212,167,0.06)", stroke: C.teal, "stroke-width": 1.5 }, g);
      var cols = [C.teal, C.orange, C.purple, C.blue];
      for (i = 0; i < 10; i++) {
        var bw = 30 + rnd() * 40, bh = 26 + rnd() * 34;
        a.push(S("rect", { x: 552 + rnd() * 290, y: 152 + rnd() * 150, width: bw, height: bh, rx: 4, fill: "none", stroke: cols[i % 4], "stroke-width": 2, opacity: 0 }, g));
      }
      a.push(TX(g, 540, 368, "N = 100 boxes learned end-to-end (N ≪ HWk)", { "font-size": 14, fill: C.teal, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.red, label: "dense candidates" },
        { x: 480, c: C.teal, label: "learned proposals" },
        { x: 780, c: C.red, label: "NMS at test time" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.006) / 0.12, 0, 1));
          var v = t > 0.8 ? "100,000+" : "";
          cnt.set([v, t > 0.8 ? "100" : "", t > 0.8 ? "none" : ""]);
        }
      };
    });

  /* ============ scene 2 — the two learnable parameter sets ============ */
  step("Step 2 — proposals are just weights: 100×4 boxes + 100×256 features.",
    "shared across all images, trained by backprop — initialization barely matters (Table 6)",
    function (g) {
      var i, r, c, a = [];
      TX(g, 60, 124, "proposal boxes  (N×4)", { "font-size": 15, fill: C.orange });
      S("rect", { x: 60, y: 140, width: 200, height: 160, rx: 8, fill: "rgba(245,166,35,0.07)", stroke: C.orange, "stroke-width": 1.5 }, g);
      for (r = 0; r < 4; r++) {
        a.push(TX(g, 76, 172 + r * 34, ["cx", "cy", "h", "w"][r], { "font-size": 14, fill: C.sub, opacity: 0 }));
        for (c = 0; c < 5; c++) a.push(S("rect", { x: 108 + c * 28, y: 156 + r * 34, width: 22, height: 22, rx: 3, fill: C.orange, "fill-opacity": 0.35 + c * 0.12, opacity: 0 }, g));
      }
      a.push(TX(g, 60, 330, "normalized (cx, cy, h, w) ∈ [0,1]", { "font-size": 14, fill: C.dim, opacity: 0 }));
      TX(g, 300, 124, "proposal features (N×256)", { "font-size": 15, fill: C.purple });
      S("rect", { x: 300, y: 140, width: 200, height: 160, rx: 8, fill: "rgba(192,132,252,0.07)", stroke: C.purple, "stroke-width": 1.5 }, g);
      for (i = 0; i < 100; i++) a.push(S("rect", { x: 316 + (i % 10) * 17, y: 156 + Math.floor(i / 10) * 14, width: 13, height: 10, rx: 2, fill: C.purple, "fill-opacity": 0.25 + (i % 7) * 0.08, opacity: 0 }, g));
      a.push(TX(g, 300, 330, "pose / shape / appearance priors — like DETR queries", { "font-size": 14, fill: C.dim, opacity: 0 }));
      TX(g, 560, 124, "init ablation — COCO val AP (Table 6)", { "font-size": 15, fill: C.sub });
      var inits = [["Image", 42.3], ["Random", 42.1], ["Center", 41.5], ["Grid", 41.0]];
      for (i = 0; i < 4; i++) {
        a.push(S("rect", { x: 560, y: 148 + i * 44, width: (inits[i][1] - 38) * 60, height: 24, rx: 4, fill: i === 0 ? C.teal : C.grey, opacity: 0 }, g));
        a.push(TX(g, 566, 165 + i * 44, inits[i][0], { "font-size": 14, fill: C.ink, opacity: 0 }));
        a.push(TX(g, 866, 165 + i * 44, inits[i][1].toFixed(1), { "font-size": 14, fill: C.sub, opacity: 0 }));
      }
      a.push(TX(g, 560, 348, "within ~1.3 AP — training moves them anywhere", { "font-size": 14, fill: C.teal, opacity: 0 }));
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.007) / 0.12, 0, 1));
        }
      };
    });
  /* ============ scene 3 — dynamic instance interactive head ============ */
  step("Step 3 — dynamic head: each proposal feature mints its own private conv weights.",
    "2 × 256 × 64 = 32,768 dynamic parameters per proposal, generated at every stage",
    function (g) {
      var i, a = [];
      TX(g, 60, 124, "RoI feature (from FPN)", { "font-size": 15, fill: C.blue });
      S("rect", { x: 60, y: 140, width: 150, height: 96, rx: 6, fill: "rgba(90,167,240,0.08)", stroke: C.blue, "stroke-width": 1.5 }, g);
      for (i = 0; i < 12; i++) a.push(S("rect", { x: 72 + (i % 4) * 33, y: 152 + Math.floor(i / 4) * 26, width: 26, height: 20, rx: 3, fill: C.blue, "fill-opacity": 0.3, opacity: 0 }, g));
      a.push(TX(g, 60, 262, "49 × 256 (7×7×256 flattened)", { "font-size": 14, fill: C.dim, opacity: 0 }));
      TX(g, 60, 300, "proposal feature  fₖ (256-d)", { "font-size": 15, fill: C.purple });
      S("rect", { x: 60, y: 312, width: 150, height: 26, rx: 5, fill: "rgba(192,132,252,0.12)", stroke: C.purple, "stroke-width": 1.5 }, g);
      a.push(S("path", { d: "M215 188 L268 188", stroke: C.blue, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M215 325 L240 325 L240 220 L268 220", stroke: C.purple, "stroke-width": 2, fill: "none", opacity: 0 }, g));
      TX(g, 280, 124, "linear₁ → split → weights", { "font-size": 15, fill: C.purple });
      S("rect", { x: 272, y: 150, width: 120, height: 100, rx: 6, fill: "rgba(192,132,252,0.07)", stroke: C.purple, "stroke-width": 1.5 }, g);
      a.push(S("rect", { x: 288, y: 164, width: 44, height: 72, rx: 4, fill: C.purple, "fill-opacity": 0.35, opacity: 0 }, g));
      a.push(S("rect", { x: 340, y: 184, width: 34, height: 52, rx: 4, fill: C.orange, "fill-opacity": 0.35, opacity: 0 }, g));
      a.push(TX(g, 272, 278, "W₁ (256×64)", { "font-size": 13, fill: C.purple, opacity: 0 }));
      a.push(TX(g, 272, 296, "W₂ (64×256)", { "font-size": 13, fill: C.orange, opacity: 0 }));
      a.push(TX(g, 412, 186, "bmm", { "font-size": 15, fill: C.sub, opacity: 0 }));
      a.push(S("path", { d: "M398 200 L462 200", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M462 194 L472 200 L462 206 z", fill: C.teal, opacity: 0 }, g));
      TX(g, 492, 124, "per-proposal filtering", { "font-size": 15, fill: C.teal });
      S("rect", { x: 484, y: 150, width: 150, height: 100, rx: 6, fill: "rgba(45,212,167,0.08)", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 500, 190, "relu(norm(rₖW₁))", { "font-size": 14, fill: C.sub });
      TX(g, 500, 214, "× W₂ → norm → relu", { "font-size": 14, fill: C.sub });
      a.push(S("path", { d: "M640 200 L700 200", stroke: C.teal, "stroke-width": 2, opacity: 0 }, g));
      a.push(S("path", { d: "M700 194 L710 200 L700 206 z", fill: C.teal, opacity: 0 }, g));
      TX(g, 716, 124, "object feature", { "font-size": 15, fill: C.teal });
      S("rect", { x: 716, y: 150, width: 160, height: 44, rx: 6, fill: "rgba(45,212,167,0.12)", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 732, 178, "oₖ  (256-d)", { "font-size": 15, fill: C.ink });
      TX(g, 716, 226, "→ cls head + box head", { "font-size": 14, fill: C.dim });
      a.push(TX(g, 492, 300, "same 1×1 conv architecture —", { "font-size": 14, fill: C.dim, opacity: 0 }));
      a.push(TX(g, 492, 320, "different weights per proposal", { "font-size": 14, fill: C.dim, opacity: 0 }));
      var cnt = makeCounters(g, [
        { x: 240, c: C.purple, label: "dynamic params / proposal" },
        { x: 720, c: C.teal, label: "AP gain vs multi-head attn" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.01) / 0.12, 0, 1));
          cnt.set([t > 0.7 ? "32,768" : "", t > 0.7 ? "+6.6" : ""]);
        }
      };
    });

  /* ============ scene 4 — six stages of iterative refinement ============ */
  step("Step 4 — 6 stages: boxes start randomly spread, then migrate onto objects.",
    "random spread gives recall, refinement gives precision; duplicates merge into 'no object'",
    function (g) {
      var i, a = [], rnd = mulberry32(21);
      var objs = [[150, 165, 46, 40], [320, 150, 30, 60], [255, 265, 70, 46], [430, 235, 36, 36], [120, 290, 44, 30]];
      var boxes = [], tgt = [], start = [], gone = [];
      TX(g, 60, 124, "stage progression (learned proposals → refined predictions, Fig. 5)", { "font-size": 15, fill: C.sub });
      S("rect", { x: 60, y: 140, width: 440, height: 220, rx: 8, fill: "rgba(90,167,240,0.05)", stroke: C.grey, "stroke-width": 1.5 }, g);
      for (i = 0; i < objs.length; i++) {
        a.push(S("rect", { x: objs[i][0] - 2, y: objs[i][1] - 2, width: objs[i][2] + 4, height: objs[i][3] + 4, rx: 4, fill: "rgba(45,212,167,0.15)", stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "4 3" }, g));
      }
      TX(g, 60, 388, "dashed teal = ground-truth objects", { "font-size": 13, fill: C.dim });
      for (i = 0; i < 34; i++) {
        var keep = i < objs.length;
        var o = objs[i % objs.length];
        start.push([66 + rnd() * 420, 146 + rnd() * 200]);
        tgt.push(keep ? [o[0], o[1]] : [66 + rnd() * 420, 146 + rnd() * 200]);
        gone.push(!keep && rnd() < 0.45);
        boxes.push(S("rect", { x: start[i][0], y: start[i][1], width: 26 + rnd() * 18, height: 22 + rnd() * 14, rx: 3, fill: "none", stroke: "#eef3f8", "stroke-width": 1.4, opacity: 0.9 }, g));
      }
      var stageTx = TX(g, 560, 150, "stage 1", { "font-size": 22, "font-weight": 800, fill: C.orange });
      var apTx = TX(g, 560, 190, "", { "font-size": 16, fill: C.sub });
      var note = TX(g, 560, 226, "1 stage: 21.7 AP — refinement alone is the model", { "font-size": 14, fill: C.dim });
      var note2 = TX(g, 560, 250, "6 stages saturate at 42.3 AP (Table 8)", { "font-size": 14, fill: C.dim });
      var stages = [[1, "21.7"], [2, "36.2"], [3, "39.9"], [4, "41.3"], [5, "41.9"], [6, "42.3"]];
      return {
        update: function (t) {
          var f = ease(clamp((t - 0.1) / 0.8, 0, 1));
          var st = Math.min(6, 1 + Math.floor(t * 7));
          stageTx.textContent = "stage " + st;
          apTx.textContent = "val AP: " + stages[st - 1][1];
          for (i = 0; i < boxes.length; i++) {
            var x = lerp(start[i][0], tgt[i][0], f), y = lerp(start[i][1], tgt[i][1], f);
            boxes[i].setAttribute("x", x); boxes[i].setAttribute("y", y);
            boxes[i].setAttribute("stroke", f > 0.85 && !gone[i] ? C.teal : "#eef3f8");
            boxes[i].setAttribute("opacity", gone[i] && f > 0.85 ? 0.12 : 0.9);
          }
        }
      };
    });
  /* ============ scene 5 — one-to-one matching loss ============ */
  step("Step 5 — Hungarian matching + loss: one box per object, so no NMS.",
    "L = 2·L_cls + 5·L_L1 + 2·L_giou — the three weights λ = 2, 5, 2 (Table 7)",
    function (g) {
      var i, a = [], rows = [];
      TX(g, 60, 124, "predicted (100 learnable boxes)  ⇄  ground truth (5 objects)", { "font-size": 15, fill: C.sub });
      S("rect", { x: 60, y: 140, width: 250, height: 190, rx: 8, fill: "rgba(244,88,122,0.05)", stroke: C.red, "stroke-width": 1.5 }, g);
      TX(g, 74, 164, "predictions", { "font-size": 14, fill: C.red });
      var preds = [[90, 190, 44, 38], [180, 210, 30, 52], [120, 280, 60, 36], [230, 180, 40, 40], [200, 270, 34, 44]];
      for (i = 0; i < preds.length; i++) {
        a.push(S("rect", { x: preds[i][0], y: preds[i][1], width: preds[i][2], height: preds[i][3], rx: 3, fill: "none", stroke: C.red, "stroke-width": 1.5 }, g));
      }
      var rnd = mulberry32(5);
      for (i = 0; i < 24; i++) {
        a.push(S("rect", { x: 74 + rnd() * 210, y: 175 + rnd() * 140, width: 12 + rnd() * 10, height: 10 + rnd() * 10, rx: 2, fill: "none", stroke: C.dim, "stroke-width": 1, opacity: 0.5 }, g));
      }
      TX(g, 60, 358, "95+ unmatched predictions → pushed to 'no object' by the loss", { "font-size": 13, fill: C.dim });
      S("rect", { x: 390, y: 140, width: 150, height: 190, rx: 8, fill: "rgba(45,212,167,0.05)", stroke: C.teal, "stroke-width": 1.5 }, g);
      TX(g, 404, 164, "ground truth", { "font-size": 14, fill: C.teal });
      var gts = [[415, 190, 44, 38], [470, 230, 30, 52], [420, 285, 60, 36], [500, 180, 30, 30], [430, 185, 20, 18]];
      for (i = 0; i < gts.length; i++) {
        a.push(S("rect", { x: gts[i][0], y: gts[i][1], width: gts[i][2], height: gts[i][3], rx: 3, fill: "rgba(45,212,167,0.18)", stroke: C.teal, "stroke-width": 1.5, "stroke-dasharray": "4 3" }, g));
      }
      var links = ["M136 209 L413 209", "M182 298 L418 303"];
      for (i = 0; i < links.length; i++) {
        a.push(S("path", { d: links[i], stroke: C.orange, "stroke-width": 2, fill: "none", "stroke-linecap": "round" }, g));
      }
      TX(g, 600, 124, "one worked example (λ = 2, 5, 2)", { "font-size": 15, fill: C.orange });
      rows.push(TX(g, 600, 160, "L_cls  = 0.30  (focal)", { "font-size": 15, fill: C.ink }));
      rows.push(TX(g, 600, 188, "L_L1   = 0.05  (box)", { "font-size": 15, fill: C.ink }));
      rows.push(TX(g, 600, 216, "L_giou = 1−0.80 = 0.20", { "font-size": 15, fill: C.ink }));
      a.push(TX(g, 600, 252, "L = 2(0.30) + 5(0.05) + 2(0.20) = 1.25", { "font-size": 16, "font-weight": 700, fill: C.orange }));
      TX(g, 600, 300, "unmatched pairs contribute nothing —", { "font-size": 14, fill: C.dim });
      TX(g, 600, 320, "bipartite matching picks 1 prediction per GT", { "font-size": 14, fill: C.dim });
      var cnt = makeCounters(g, [{ x: 480, c: C.teal, label: "predictions per object (matching)" }]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.012) / 0.12, 0, 1));
          cnt.set([t > 0.5 ? "exactly 1" : ""]);
        }
      };
    });

  /* ============ scene 6 — headline results ============ */
  step("Step 6 — the payoff: dense-level accuracy with sparse end-to-end speed.",
    "COCO val2017, R50 backbone; CrowdHuman is the crowded-pedestrian benchmark",
    function (g) {
      var i, a = [];
      TX(g, 60, 130, "COCO val2017 — AP vs FPS (R50)", { "font-size": 16, "font-weight": 700, fill: C.ink });
      var pts = [[38.7, 24, "RetinaNet R50", C.dim, 0], [40.2, 26, "Faster R-CNN R50", C.grey, 0], [43.8, 19, "Deformable DETR R50", C.blue, 0], [45.0, 22, "Sparse R-CNN R50", C.teal, 1]];
      TX(g, 64, 338, "15", { "font-size": 12, fill: C.dim });
      TX(g, 416, 338, "30", { "font-size": 12, fill: C.dim });
      TX(g, 52, 324, "35", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      TX(g, 52, 168, "47", { "font-size": 12, fill: C.dim, "text-anchor": "end" });
      S("path", { d: "M60 320 L440 320", stroke: C.line, "stroke-width": 1.5 }, g);
      S("path", { d: "M60 150 L60 320", stroke: C.line, "stroke-width": 1.5 }, g);
      for (i = 0; i < pts.length; i++) {
        var p = pts[i];
        var cx = 70 + ((p[1] - 15) / 15) * 360;
        var cy = 320 - ((p[0] - 35) / 12) * 160;
        a.push(S("circle", { cx: cx, cy: cy, r: 8, fill: p[3], opacity: 0.9 }, g));
        var anch = i === 1 ? "end" : "start";
        var lx = i === 1 ? cx - 12 : cx + 12;
        a.push(TX(g, lx, cy + 5, p[2] + " — " + p[0].toFixed(1) + " AP", { "font-size": 14, fill: p[3], "font-weight": p[4] ? 800 : 400, "text-anchor": anch }));
      }
      TX(g, 500, 130, "beyond COCO", { "font-size": 16, "font-weight": 700, fill: C.ink });
      a.push(TX(g, 500, 164, "CrowdHuman test: 89.2 AP (R101)", { "font-size": 15, fill: C.teal }));
      a.push(TX(g, 500, 190, "vs 86.7 AP — RepPoints (Table 5)", { "font-size": 14, fill: C.dim }));
      a.push(TX(g, 500, 228, "12× fewer training epochs than DETR", { "font-size": 15, fill: C.orange }));
      a.push(TX(g, 500, 254, "50 vs 500 (Fig. 2 convergence)", { "font-size": 14, fill: C.dim }));
      var cnt = makeCounters(g, [
        { x: 200, c: C.teal, label: "COCO AP (R50)" },
        { x: 480, c: C.orange, label: "fps (R50)" },
        { x: 760, c: C.blue, label: "NMS passes" }
      ]);
      return {
        update: function (t) {
          for (i = 0; i < a.length; i++) a[i].setAttribute("opacity", clamp((t - i * 0.02) / 0.14, 0, 1));
          cnt.set([t > 0.6 ? "45.0" : "", t > 0.6 ? "22" : "", t > 0.6 ? "0" : ""]);
        }
      };
    });

  /* ==================== mount ==================== */
  function mount(el) {
    var DUR = 2600, HOLD = 500;
    var root = document.createElement("div");
    root.style.cssText = "background:" + C.bg + ";border:1px solid #232c37;border-radius:14px;padding:14px 16px 12px;color:" + C.ink + ";font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;";
    el.appendChild(root);
    var svg = S("svg", { viewBox: "0 0 960 540", width: "100%", role: "img" });
    root.appendChild(svg);
    S("rect", { x: 0, y: 0, width: 960, height: 540, fill: C.bg }, svg);
    TX(svg, 40, 54, "Sparse R-CNN: detection with learned proposals", { "font-size": 33, "font-weight": 800, fill: C.ink });
    TX(svg, 40, 84, "100 learnable proposals replace anchors, RPN and NMS", { "font-size": 17, fill: C.sub });
    var stage = S("g", {}, svg);
    S("path", { d: "M40 496 L920 496", stroke: C.line, "stroke-width": 1 }, svg);
    var footerTx = TX(svg, 40, 522, "", { "font-size": 16, fill: C.dim });
    var scenes = STEPS.map(function (st) {
      var g = S("g", { display: "none" }, stage);
      TX(g, 40, 106, st.caption, { "font-size": 19, "font-weight": 700, fill: C.teal });
      return { g: g, api: st.build(g), footer: st.footer, caption: st.caption };
    });
    var ctl = document.createElement("div");
    ctl.className = "pwa-ctl";
    ctl.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:12px";
    root.appendChild(ctl);
    var bPrev = document.createElement("button");
    var bPlay = document.createElement("button");
    var bNext = document.createElement("button");
    [bPrev, bPlay, bNext].forEach(function (b, bi) {
      b.textContent = ["◀ Prev", "Pause", "Next ▶"][bi];
      b.style.cssText = "border:1px solid #2a3542;background:#161d26;color:#eef3f8;font-size:14px;padding:6px 14px;border-radius:8px;cursor:pointer";
      if (bi === 0) b.style.cssText += ";border-color:#3b82f6";
      if (bi === 1) b.style.cssText += ";border-color:#2dd4bf";
      ctl.appendChild(b);
    });
    var capTx = document.createElement("span");
    capTx.style.cssText = "flex:1 1 240px;font-size:15px;color:#c6d0da";
    ctl.appendChild(capTx);
    var indTx = document.createElement("span");
    indTx.style.cssText = "font-size:14px;color:#9aa8b6;font-variant-numeric:tabular-nums";
    ctl.appendChild(indTx);
    var idx = 0, t = 0, playing = true, last = 0, raf = 0;
    var qStep = parseInt(new URLSearchParams(location.search).get("step") || "", 10);
    if (!isNaN(qStep)) { idx = clamp(qStep - 1, 0, scenes.length - 1); t = 1; playing = false; }
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) { t = 1; playing = false; }
    bPlay.textContent = playing ? "Pause" : "Play";
    function render() {
      scenes.forEach(function (s, i) { s.g.setAttribute("display", i === idx ? "" : "none"); });
      scenes[idx].api.update(clamp(t, 0, 1));
      footerTx.textContent = scenes[idx].footer;
      capTx.textContent = scenes[idx].caption || "";
      indTx.textContent = "step " + (idx + 1) + " / " + scenes.length;
    }
    function tick(ts) {
      if (!last) last = ts;
      var dt = ts - last; last = ts;
      if (playing) {
        t += dt / DUR;
        if (t >= 1 + HOLD / DUR) { t = 0; idx = (idx + 1) % scenes.length; }
      }
      render();
      raf = requestAnimationFrame(tick);
    }
    bPrev.onclick = function () { idx = (idx - 1 + scenes.length) % scenes.length; t = 1; render(); };
    bNext.onclick = function () { idx = (idx + 1) % scenes.length; t = 1; render(); };
    bPlay.onclick = function () { playing = !playing; bPlay.textContent = playing ? "Pause" : "Play"; };
    render();
    raf = requestAnimationFrame(tick);
    el._pwaDestroy = function () { cancelAnimationFrame(raf); root.remove(); };
    return { destroy: el._pwaDestroy };
  }
  window.PaperAnim = { mount: mount };
})();